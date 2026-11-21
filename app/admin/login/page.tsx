"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ArrowLeft } from "lucide-react";
import DelapanBelasLogo from "@/components/DelapanBelasLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@rc-studio.pro");
  const [password, setPassword] = useState("admin123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.success) {
        router.push("/admin");
      } else {
        setError(data.error || "Authentication failed. Please verify credentials.");
      }
    } catch (err) {
      setError("An error occurred during sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 sm:p-12 bg-offwhite dark:bg-noir-950 text-noir-900 dark:text-offwhite transition-colors duration-500">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-noir-400 hover:text-noir-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={13} />
          <span>Return to delapanbelas.pro</span>
        </Link>
      </div>

      <div className="w-full max-w-md mx-auto">
        <div className="p-8 sm:p-10 border border-black/10 dark:border-white/10 bg-white dark:bg-noir-900 shadow-2xl">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-black/10 dark:border-white/10">
            <DelapanBelasLogo size="md" />
            <span className="text-[10px] uppercase tracking-[0.25em] font-mono text-noir-400">
              CMS Portal
            </span>
          </div>

          <h2 className="font-serif text-2xl font-light mb-2">
            delapanbelas.pro Studio Admin
          </h2>
          <p className="text-xs text-noir-500 dark:text-noir-400 font-sans mb-6">
            Enter administrative credentials to manage portfolio projects, page contents, client bookings, and website settings.
          </p>

          {error && (
            <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-mono">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1.5">
                Admin Email
              </label>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-offwhite dark:bg-noir-850 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans tracking-wide text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-offwhite dark:bg-noir-850 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans tracking-wide text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 flex items-center justify-center gap-2 py-3.5 px-6 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs uppercase tracking-[0.25em] font-medium hover:bg-forest hover:text-white transition-all shadow-md disabled:opacity-50"
            >
              <span>{loading ? "Authenticating..." : "Sign In to Studio CMS"}</span>
              <ArrowRight size={14} />
            </button>
          </form>

          {/* Quick Credential Hint */}
          <div className="mt-8 pt-4 border-t border-black/5 dark:border-white/5 text-[10px] font-mono text-noir-400 text-center">
            Default credentials: <span className="text-forest font-semibold">admin</span> / <span className="text-forest font-semibold">admin123</span>
          </div>
        </div>
      </div>

      <div className="text-center text-[10px] uppercase tracking-[0.25em] font-mono text-noir-400">
        Delapan Belas CMS • delapanbelas.pro
      </div>
    </div>
  );
}
