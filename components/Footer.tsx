"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import DelapanBelasLogo from "./DelapanBelasLogo";
import InstagramIcon from "./icons/InstagramIcon";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-offwhite-alt dark:bg-noir-950 border-t border-black/5 dark:border-white/5 py-12 md:py-16 transition-colors duration-500 relative">
      {/* Top Dark Green Accent Hairline */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-forest/40 to-transparent" />

      <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 pb-10 md:pb-16 border-b border-black/5 dark:border-white/5">
          {/* Brand & Logo */}
          <div className="md:col-span-5 flex flex-col justify-between">
            <div>
              <Link href="/" className="inline-block mb-4">
                <DelapanBelasLogo size="lg" />
              </Link>
              <p className="font-serif text-2xl md:text-3xl text-noir-900 dark:text-offwhite font-light italic leading-snug max-w-sm mb-4">
                Capturing moments, creating timeless stories.
              </p>
              <p className="text-xs uppercase tracking-[0.25em] text-forest dark:text-emerald-400 font-mono font-medium">
                Karawang, Indonesia — Worldwide Commissions
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3">
            <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block mb-6">
              Navigation
            </span>
            <ul className="space-y-3">
              {[
                { label: "Selected Works", href: "/portfolio" },
                { label: "Studio Philosophy", href: "/about" },
                { label: "Photography Services", href: "/services" },
                { label: "Booking Inquiry", href: "/contact" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-xs uppercase tracking-[0.2em] text-noir-500 dark:text-noir-300 hover:text-forest dark:hover:text-emerald-400 transition-colors duration-200"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Socials & Contact */}
          <div className="md:col-span-4">
            <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block mb-6">
              Connect & Archive
            </span>
            <div className="space-y-3">
              <a
                href="https://instagram.com/delapanbelas.project"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between py-1 text-xs uppercase tracking-[0.2em] text-noir-500 dark:text-noir-300 hover:text-forest dark:hover:text-emerald-400 transition-colors border-b border-black/5 dark:border-white/5"
              >
                <span className="flex items-center gap-2">
                  <InstagramIcon size={14} className="group-hover:text-forest dark:group-hover:text-emerald-400 transition-colors" />
                  <span>@delapanbelas.project</span>
                </span>
                <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-forest dark:group-hover:text-emerald-400 transition-transform" />
              </a>
              <a
                href="https://wa.me/+6283806123055"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between py-1 text-xs uppercase tracking-[0.2em] text-noir-500 dark:text-noir-300 hover:text-forest dark:hover:text-emerald-400 transition-colors border-b border-black/5 dark:border-white/5"
              >
                <span className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-forest animate-pulse" />
                  <span>WhatsApp Direct Concierge</span>
                </span>
                <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-forest dark:group-hover:text-emerald-400 transition-transform" />
              </a>
              <Link
                href="/admin"
                className="group flex items-center justify-between py-1 text-xs uppercase tracking-[0.2em] text-noir-400 hover:text-forest dark:hover:text-emerald-400 transition-colors border-b border-black/5 dark:border-white/5"
              >
                <span>delapanbelas.pro CMS</span>
                <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-forest dark:group-hover:text-emerald-400 transition-transform" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 md:pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.25em] text-noir-400">
          <div>
            © {currentYear} Delapanbelas.project (delapanbelas.pro). All rights reserved.
          </div>
          <div className="flex items-center gap-2 text-forest dark:text-emerald-400 font-mono font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-forest dark:bg-emerald-400" />
            <span>Delapan Belas Creative Agency × Photography</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
