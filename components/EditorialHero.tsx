"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Play, Pause } from "lucide-react";
import { HeroSlide } from "@/lib/types";

interface Props {
  headline?: string;
  subtitle?: string;
  ctaText?: string;
  slides?: HeroSlide[];
  autoplayInterval?: number;
}

const fallbackSlides: HeroSlide[] = [
  {
    id: "slide-1",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882923/public/18web/c23gzecvtp3kggqq27ej.jpg",
    title: "Quiet Devotion",
    location: "Karawang, West Java",
    category: "Monochrome Prewedding",
  },
  {
    id: "slide-2",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882497/ihvhl3th0gztkf4gfxkf.jpg",
    title: "Scholar's Grace",
    location: "UBP Karawang, Indonesia",
    category: "Graduation Editorial",
  },
  {
    id: "slide-3",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349653/lyqj4rgwqupqdnn0nngs.jpg",
    title: "Collective Momentum",
    location: "Pine Forest, West Java",
    category: "Corporate Team Building",
  },
  {
    id: "slide-4",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1797349598/vevytn3xifzvqja1ymct.jpg",
    title: "Woodland Tactics",
    location: "Outdoor Outbound Arena",
    category: "Action Documentary",
  },
  {
    id: "slide-5",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882503/ictw1fdujqnbdg48tuyg.jpg",
    title: "Silent Promenade",
    location: "Karawang, Indonesia",
    category: "Cinematic Engagement",
  },
];

export default function EditorialHero({
  headline = "Capturing Moments, Creating Stories.",
  subtitle = "Delapan Belas — An independent fine-art photography studio & creative agency dedicated to cinematic observation, generous composition, and intimate storytelling.",
  ctaText = "Explore Portfolio",
  slides,
  autoplayInterval = 6,
}: Props) {
  const activeSlides = slides && slides.length > 0 ? slides : fallbackSlides;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const total = activeSlides.length;

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goToSlide = (idx: number) => {
    setCurrentIndex(idx);
  };

  useEffect(() => {
    if (currentIndex >= total) {
      setCurrentIndex(0);
    }
  }, [currentIndex, total]);

  useEffect(() => {
    if (!isPlaying || isHovered || total <= 1) return;
    const intervalMs = Math.max(3, autoplayInterval) * 1000;
    const timer = setInterval(() => {
      goToNext();
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPlaying, isHovered, autoplayInterval, total, goToNext]);

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const deltaX = touchStartX.current - touchEndX;

    if (Math.abs(deltaX) > 40) {
      if (deltaX > 0) {
        goToNext();
      } else {
        goToPrev();
      }
    }
    touchStartX.current = null;
  };

  const current = activeSlides[currentIndex] || activeSlides[0];

  const currentHeadline = current.headline?.trim() || headline;
  const currentSubtitle = current.subtitle?.trim() || subtitle;
  const currentCtaText = current.ctaText?.trim() || ctaText;
  const currentCtaLink = current.ctaLink?.trim() || "/portfolio";

  return (
    <section
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full min-h-[88svh] md:min-h-screen flex flex-col justify-between pt-20 pb-6 sm:pt-24 sm:pb-12 px-5 sm:px-10 md:px-14 overflow-hidden bg-offwhite dark:bg-noir-950 transition-colors duration-500 select-none"
    >
      {/* Background Hero Photography - Full-bleed on mobile, framed on desktop */}
      <div className="absolute inset-0 sm:inset-6 md:inset-8 sm:top-24 rounded-none overflow-hidden z-0">
        {activeSlides.map((item, idx) => (
          <div
            key={item.id || idx}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              idx === currentIndex ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <Image
              src={item.url}
              alt={item.title || "Delapan Belas Photography"}
              fill
              priority={idx === 0}
              loading="eager"
              quality={95}
              className="object-cover object-center filter brightness-[0.94] dark:brightness-[0.85]"
              sizes="(max-width: 768px) 700px, 100vw"
            />
            {/* Soft filmic gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/25 sm:from-black/75 sm:via-black/15 sm:to-black/15" />
          </div>
        ))}

        {/* Minimalist Desktop Navigation Arrows */}
        {total > 1 && (
          <div className="hidden sm:flex absolute inset-y-0 inset-x-4 md:inset-x-8 items-center justify-between pointer-events-none z-10">
            <button
              onClick={goToPrev}
              aria-label="Previous slide"
              className="pointer-events-auto w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-black/30 hover:bg-black/60 text-white/80 hover:text-white backdrop-blur-md border border-white/10 transition-all rounded-full opacity-60 hover:opacity-100 -translate-x-1 hover:translate-x-0"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={goToNext}
              aria-label="Next slide"
              className="pointer-events-auto w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-black/30 hover:bg-black/60 text-white/80 hover:text-white backdrop-blur-md border border-white/10 transition-all rounded-full opacity-60 hover:opacity-100 translate-x-1 hover:translate-x-0"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>

      {/* Top spacer to align with navbar */}
      <div className="relative z-10" />

      {/* Hero Content - Minimal Typography Overlay */}
      <div className="relative z-10 max-w-7xl mx-auto w-full text-white pb-2 sm:pb-6 md:pb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 md:gap-8">
          <div className="max-w-2xl">
            {/* Small uppercase category & metadata */}
            <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 mb-3 sm:mb-4">
              <span className="w-2 h-2 mt-1 sm:mt-0 flex-shrink-0 rounded-full bg-forest-light dark:bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(13,112,92,0.8)]" />
              <span className="font-mono text-[10px] md:text-xs tracking-[0.2em] sm:tracking-[0.3em] uppercase text-white/90 leading-relaxed">
                {current.category || "Fine Art"} {current.location ? `— ${current.location}` : ""} {current.title ? `(${current.title})` : ""}
              </span>
            </div>

            {/* Editorial Headline */}
            <h1 className="font-serif text-[34px] sm:text-6xl md:text-7xl lg:text-8xl font-normal tracking-tight leading-[1.08] sm:leading-[1.05] mb-3 sm:mb-5 text-white transition-opacity duration-500">
              {currentHeadline.includes(",") ? (
                <>
                  {currentHeadline.split(",")[0]}, <br />
                  <span className="italic font-light">{currentHeadline.split(",").slice(1).join(",")}</span>
                </>
              ) : (
                currentHeadline
              )}
            </h1>

            {/* Introductory description */}
            <p className="text-xs sm:text-sm md:text-base text-white/80 font-sans font-light max-w-lg leading-relaxed tracking-wide line-clamp-3 sm:line-clamp-none transition-opacity duration-500">
              {currentSubtitle}
            </p>
          </div>

          {/* Action CTAs */}
          <div className="grid grid-cols-2 sm:flex sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-4 pt-1 sm:pt-0">
            <Link
              href={currentCtaLink}
              className="group inline-flex items-center justify-center gap-2 sm:gap-3 px-3 sm:px-8 py-3.5 sm:py-4 bg-white text-noir-950 hover:bg-forest hover:text-white text-[10px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.25em] font-medium transition-all duration-300 shadow-xl shadow-black/30 whitespace-nowrap"
            >
              <span>{currentCtaText}</span>
              <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform flex-shrink-0" />
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-3 sm:px-8 py-3.5 sm:py-4 border border-white/40 hover:border-forest-light hover:bg-forest/20 text-white text-[10px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.25em] font-medium backdrop-blur-sm transition-all duration-300 whitespace-nowrap"
            >
              <span>Inquire Date</span>
            </Link>
          </div>
        </div>

        {/* Slideshow index indicators & interactive controls */}
        <div className="flex items-center justify-between pt-4 sm:pt-8 border-t border-white/20 mt-5 sm:mt-8 gap-3 text-xs font-mono tracking-widest text-white/70">
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
            {/* Slide Index & Progress Bar */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <span className="text-emerald-400 font-semibold text-[11px] sm:text-xs">0{currentIndex + 1}</span>
              <div className="w-14 sm:w-20 md:w-28 h-[2px] bg-white/30 relative overflow-hidden rounded-full">
                <div
                  className="absolute top-0 left-0 bottom-0 bg-gradient-to-r from-forest to-emerald-400 transition-all duration-500 rounded-full shadow-[0_0_8px_rgba(0,83,67,0.7)]"
                  style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
                />
              </div>
              <span className="text-[11px] sm:text-xs">0{total}</span>
            </div>

            {/* Direct Slide Dots / Selectors */}
            {total > 1 && (
              <div className="flex items-center gap-1.5">
                {activeSlides.map((_, sIdx) => (
                  <button
                    key={sIdx}
                    onClick={() => goToSlide(sIdx)}
                    title={`Slide ${sIdx + 1}`}
                    aria-label={`Go to slide ${sIdx + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      sIdx === currentIndex ? "w-5 sm:w-6 bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" : "w-1.5 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {/* Compact Mobile Arrows + Play/Pause */}
            {total > 1 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={goToPrev}
                  aria-label="Previous slide"
                  className="sm:hidden p-1.5 rounded-full bg-white/10 text-white/80 hover:text-white"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-1.5 hover:text-white transition-colors"
                  title={isPlaying ? "Pause autoplay" : "Resume autoplay"}
                  aria-label={isPlaying ? "Pause autoplay" : "Resume autoplay"}
                >
                  {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                </button>
                <button
                  onClick={goToNext}
                  aria-label="Next slide"
                  className="sm:hidden p-1.5 rounded-full bg-white/10 text-white/80 hover:text-white"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            )}

            <span className="hidden lg:inline text-[10px] text-white/50 uppercase tracking-[0.2em]">
              Drag or use arrows to navigate
            </span>

            <a
              href="#editorial-canvas"
              className="hidden md:flex items-center gap-2 hover:text-white transition-colors"
            >
              <span>Scroll to Archive</span>
              <ArrowDown size={14} className="animate-bounce" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
