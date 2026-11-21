"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function EditorialPhilosophy() {
  return (
    <section className="py-24 md:py-36 bg-offwhite-alt dark:bg-noir-950 border-t border-black/5 dark:border-white/5 transition-colors duration-500">
      <div className="max-w-5xl mx-auto px-6 md:px-12 text-center">
        <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block mb-6">
          Studio Philosophy
        </span>

        <blockquote className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-noir-900 dark:text-offwhite font-light italic leading-tight mb-8">
          &ldquo;The photograph is not an attempt to freeze time, but a quiet commitment to honor the feeling that lived inside it.&rdquo;
        </blockquote>

        <p className="text-xs md:text-sm text-noir-500 dark:text-noir-300 font-sans max-w-xl mx-auto leading-relaxed tracking-wider uppercase mb-12">
          Rejecting formulaic poses and artificial filters. We craft timeless visual narratives with unhurried editorial precision.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <Link
            href="/about"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] font-medium text-noir-900 dark:text-offwhite border-b border-noir-900 dark:border-offwhite pb-1 hover:text-forest hover:border-forest transition-colors"
          >
            <span>Read Studio Approach</span>
            <ArrowUpRight size={13} />
          </Link>
          <span className="hidden sm:inline-block text-noir-300">•</span>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] font-medium text-noir-900 dark:text-offwhite border-b border-noir-900 dark:border-offwhite pb-1 hover:text-forest hover:border-forest transition-colors"
          >
            <span>Book 2025/2026 Session</span>
            <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  );
}

