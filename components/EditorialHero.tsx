"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";

interface Props {
  headline?: string;
  subtitle?: string;
  ctaText?: string;
}

export default function EditorialHero({
  headline = "Capturing Moments, Creating Stories.",
  subtitle = "Delapan Belas — An independent fine-art photography studio & creative agency dedicated to cinematic observation, generous composition, and intimate storytelling.",
  ctaText = "Explore Portfolio",
}: Props) {
  const heroImages = [
    {
      url: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2000&auto=format&fit=crop",
      title: "Elena & Marcus",
      location: "Uluwatu, Bali",
      category: "Matrimonial Editorial",
    },
    {
      url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2000&auto=format&fit=crop",
      title: "UNSIKA Subhakti Class",
      location: "Karawang, Indonesia",
      category: "Graduation Honor",
    },
    {
      url: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=2000&auto=format&fit=crop",
      title: "Nisa & Fathir",
      location: "Karawang, West Java",
      category: "Cinematic Prewedding",
    },
    {
      url: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2000&auto=format&fit=crop",
      title: "Atelier Couture",
      location: "Paris, France",
      category: "High Fashion",
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % heroImages.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  const current = heroImages[currentIndex];

  return (
    <section className="relative w-full min-h-[92vh] md:min-h-screen flex flex-col justify-between pt-24 pb-12 px-6 md:px-12 overflow-hidden bg-offwhite dark:bg-noir-950 transition-colors duration-500">
      {/* Background Hero Photography - 85% visual prominence */}
      <div className="absolute inset-4 md:inset-8 top-20 md:top-24 rounded-none overflow-hidden z-0">
        {heroImages.map((item, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              idx === currentIndex ? "opacity-100 scale-100" : "opacity-0 scale-105"
            } transition-transform duration-10000`}
          >
            <Image
              src={item.url}
              alt={item.title}
              fill
              priority={idx === 0}
              className="object-cover object-center filter brightness-[0.88] dark:brightness-[0.78]"
              sizes="100vw"
            />
            {/* Soft filmic gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          </div>
        ))}
      </div>

      {/* Top spacer to align with navbar */}
      <div className="relative z-10" />

      {/* Hero Content - Minimal Typography Overlay (15% text) */}
      <div className="relative z-10 max-w-7xl mx-auto w-full text-white pb-6 md:pb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-2xl">
            {/* Small uppercase category & metadata */}
            <div className="flex items-center gap-3 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-forest animate-pulse" />
              <span className="font-mono text-[10px] md:text-xs tracking-[0.3em] uppercase text-white/80">
                {current.category} — {current.location}
              </span>
            </div>

            {/* Editorial Headline */}
            <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-normal tracking-tight leading-[1.05] mb-5 text-white">
              {headline.includes(",") ? (
                <>
                  {headline.split(",")[0]}, <br />
                  <span className="italic font-light">{headline.split(",").slice(1).join(",")}</span>
                </>
              ) : (
                headline
              )}
            </h1>

            {/* Introductory description */}
            <p className="text-sm md:text-base text-white/75 font-sans font-light max-w-lg leading-relaxed tracking-wide">
              {subtitle}
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <Link
              href="/portfolio"
              className="group inline-flex items-center justify-center gap-3 px-8 py-4 bg-white text-noir-950 hover:bg-offwhite text-xs uppercase tracking-[0.25em] font-medium transition-all duration-300 shadow-xl shadow-black/30"
            >
              <span>{ctaText}</span>
              <ArrowUpRight size={15} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-8 py-4 border border-white/40 hover:border-white text-white text-xs uppercase tracking-[0.25em] font-medium backdrop-blur-sm transition-all duration-300"
            >
              <span>Inquire Date</span>
            </Link>
          </div>
        </div>

        {/* Slideshow index indicators & scroll indicator */}
        <div className="flex items-center justify-between pt-8 border-t border-white/20 mt-8 text-xs font-mono tracking-widest text-white/70">
          <div className="flex items-center gap-3">
            <span>0{currentIndex + 1}</span>
            <div className="w-16 h-[1px] bg-white/30 relative overflow-hidden">
              <div
                className="absolute top-0 left-0 bottom-0 bg-white transition-all duration-500"
                style={{ width: `${((currentIndex + 1) / heroImages.length) * 100}%` }}
              />
            </div>
            <span>0{heroImages.length}</span>
          </div>

          <a
            href="#editorial-canvas"
            className="hidden md:flex items-center gap-2 hover:text-white transition-colors"
          >
            <span>Scroll to Archive</span>
            <ArrowDown size={14} className="animate-bounce" />
          </a>
        </div>
      </div>
    </section>
  );
}
