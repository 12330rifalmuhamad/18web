"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import DelapanBelasLogo from "./DelapanBelasLogo";
import InstagramIcon from "./icons/InstagramIcon";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-offwhite-alt dark:bg-noir-950 border-t border-black/5 dark:border-white/5 py-16 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-black/5 dark:border-white/5">
          {/* Brand & Logo */}
          <div className="md:col-span-5 flex flex-col justify-between">
            <div>
              <Link href="/" className="inline-block mb-4">
                <DelapanBelasLogo size="lg" />
              </Link>
              <p className="font-serif text-2xl md:text-3xl text-noir-900 dark:text-offwhite font-light italic leading-snug max-w-sm mb-4">
                Capturing moments, creating timeless stories.
              </p>
              <p className="text-xs uppercase tracking-[0.25em] text-noir-400 font-sans">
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
                    className="text-xs uppercase tracking-[0.2em] text-noir-500 dark:text-noir-300 hover:text-noir-900 dark:hover:text-offwhite transition-colors duration-200"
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
                className="group flex items-center justify-between py-1 text-xs uppercase tracking-[0.2em] text-noir-500 dark:text-noir-300 hover:text-noir-900 dark:hover:text-offwhite transition-colors border-b border-black/5 dark:border-white/5"
              >
                <span className="flex items-center gap-2">
                  <InstagramIcon size={14} />
                  <span>@delapanbelas.project</span>
                </span>
                <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
              <a
                href="https://wa.me/+6283806123055"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between py-1 text-xs uppercase tracking-[0.2em] text-noir-500 dark:text-noir-300 hover:text-noir-900 dark:hover:text-offwhite transition-colors border-b border-black/5 dark:border-white/5"
              >
                <span>WhatsApp Direct Concierge</span>
                <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
              <Link
                href="/admin"
                className="group flex items-center justify-between py-1 text-xs uppercase tracking-[0.2em] text-noir-400 hover:text-noir-900 dark:hover:text-offwhite transition-colors border-b border-black/5 dark:border-white/5"
              >
                <span>delapanbelas.pro CMS</span>
                <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] uppercase tracking-[0.25em] text-noir-400">
          <div>
            © {currentYear} Delapanbelas.project (delapanbelas.pro). All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <span>Delapan Belas Creative Agency × Photography</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
