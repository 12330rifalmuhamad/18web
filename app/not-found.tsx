import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-offwhite dark:bg-noir-950 text-noir-900 dark:text-offwhite">
      <Navbar />

      <main className="flex-grow flex items-center justify-center px-6 py-32 text-center">
        <div className="max-w-md space-y-6">
          <span className="font-mono text-xs uppercase tracking-[0.3em] text-forest block">
            404 — Frame Not Found
          </span>
          <h1 className="font-serif text-5xl md:text-6xl font-light">
            Lost in the <span className="italic font-normal">Negative</span>.
          </h1>
          <p className="text-xs sm:text-sm text-noir-500 font-sans leading-relaxed">
            The plate or story you are searching for does not exist in our current portfolio catalog.
          </p>
          <div className="pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs uppercase tracking-[0.25em] font-medium hover:bg-forest hover:text-white transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Return Home</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

