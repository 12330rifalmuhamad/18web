"use client";

import React from "react";
import Image from "next/image";

interface Props {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
  forceLight?: boolean;
}

export default function DelapanBelasLogo({
  className = "",
  showText = true,
  size = "md",
  forceLight = false,
}: Props) {
  const dimensions = {
    sm: { width: 36, height: 24, text: "text-base", sub: "text-[8px]" },
    md: { width: 48, height: 32, text: "text-lg", sub: "text-[9px]" },
    lg: { width: 72, height: 48, text: "text-2xl", sub: "text-[10px]" },
  }[size];

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Official Uploaded Logo Image */}
      <div
        className="relative overflow-hidden flex-shrink-0 transition-transform duration-300 group-hover:scale-105"
        style={{ width: dimensions.width, height: dimensions.height }}
      >
        <Image
          src="/logo.png"
          alt="Delapan Belas"
          fill
          priority
          sizes="80px"
          className={`object-contain transition-all duration-300 ${
            forceLight
              ? "filter-none"
              : "filter invert dark:filter-none"
          }`}
        />
      </div>

      {showText && (
        <div className="flex flex-col">
          <span
            className={`font-serif font-bold tracking-wider leading-none transition-colors duration-300 ${
              forceLight
                ? "text-white"
                : "text-noir-900 dark:text-offwhite"
            } ${dimensions.text}`}
          >
            DELAPAN BELAS.
          </span>
          <span
            className={`uppercase tracking-[0.25em] font-mono transition-colors duration-300 ${dimensions.sub} mt-0.5 ${
              forceLight ? "text-white/80" : "text-forest dark:text-emerald-400 font-semibold"
            }`}
          >
            delapanbelas.pro
          </span>
        </div>
      )}
    </div>
  );
}

