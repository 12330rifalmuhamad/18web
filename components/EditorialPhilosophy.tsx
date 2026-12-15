"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function EditorialPhilosophy() {
  return (
    <section className="py-16 sm:py-24 md:py-36 bg-gradient-to-b from-forest/[0.04] via-offwhite-alt to-offwhite-alt dark:from-forest-surface/30 dark:via-noir-950 dark:to-noir-950 border-t border-forest/15 dark:border-forest/20 transition-colors duration-500 relative overflow-hidden">
      {/* Subtle ambient luxury green glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-forest/10 dark:bg-forest/20 blur-3xl pointer-events-none rounded-full" />

      <div className="max-w-5xl mx-auto px-5 sm:px-6 md:px-12 text-center relative z-10">
        <div className="w-10 h-[2px] bg-forest dark:bg-emerald-400/80 mx-auto mb-5 sm:mb-6" />

        <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-forest dark:text-emerald-400 block mb-4 sm:mb-6 font-medium">
          Studio Philosophy
        </span>

        <blockquote className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-noir-900 dark:text-offwhite font-light italic leading-snug sm:leading-tight mb-6 sm:mb-8">
          &ldquo;The photograph is not an attempt to freeze time, but a quiet commitment to honor the feeling that lived inside it.&rdquo;
        </blockquote>

        <p className="text-xs md:text-sm text-noir-500 dark:text-noir-300 font-sans max-w-xl mx-auto leading-relaxed tracking-wider uppercase mb-8 sm:mb-12">
          Rejecting formulaic poses and artificial filters. We craft timeless visual narratives with unhurried editorial precision.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <Link
            href="/about"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] font-medium text-noir-900 dark:text-offwhite border-b border-noir-900 dark:border-offwhite pb-1 hover:text-forest hover:border-forest dark:hover:text-emerald-400 dark:hover:border-emerald-400 transition-colors"
          >
            <span>Read Studio Approach</span>
            <ArrowUpRight size={13} className="text-forest dark:text-emerald-400" />
          </Link>
          <span className="hidden sm:inline-block text-forest/40">•</span>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] font-medium text-noir-900 dark:text-offwhite border-b border-noir-900 dark:border-offwhite pb-1 hover:text-forest hover:border-forest dark:hover:text-emerald-400 dark:hover:border-emerald-400 transition-colors"
          >
            <span>Book 2025/2026 Session</span>
            <ArrowUpRight size={13} className="text-forest dark:text-emerald-400" />
          </Link>
        </div>
      </div>
    </section>
  );
}

