"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Eye, Maximize2 } from "lucide-react";
import Lightbox from "@/components/Lightbox";
import { GalleryImage } from "@/lib/types";

interface Props {
  coverImage: string;
  title: string;
  images: GalleryImage[];
}

export default function ProjectGalleryViewer({ coverImage, title, images }: Props) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [carouselIdx, setCarouselIdx] = useState(0);

  const fullImageList: GalleryImage[] = [
    { id: "cover", url: coverImage, caption: `${title} — Cover` },
    ...(images || []),
  ];

  const openLightbox = (idx: number) => {
    setCurrentIdx(idx);
    setLightboxOpen(true);
  };

  const nextCarousel = () => {
    setCarouselIdx((prev) => (prev + 1) % fullImageList.length);
  };

  const prevCarousel = () => {
    setCarouselIdx((prev) => (prev - 1 + fullImageList.length) % fullImageList.length);
  };

  return (
    <div className="space-y-14 md:space-y-24">
      {/* 1. Large Curated Diptych / Editorial Layout */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-black/10 dark:border-white/10">
          <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400">
            Selected Plates & Diptychs
          </span>
          <span className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400">
            Tap image to inspect in full-resolution
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {fullImageList.slice(0, 2).map((img, idx) => (
            <div
              key={img.id}
              onClick={() => openLightbox(idx)}
              className="group cursor-pointer relative aspect-[4/5] w-full overflow-hidden bg-neutral-900 shadow-lg"
            >
              <Image
                src={img.url}
                alt={img.caption || title}
                fill
                quality={90}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <span className="p-3 rounded-full bg-white text-black shadow-xl">
                  <Maximize2 size={18} />
                </span>
              </div>
              {img.caption && (
                <div className="absolute bottom-3 left-3 right-3 text-white/90 text-xs font-serif italic bg-black/50 backdrop-blur-sm p-2">
                  {img.caption}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 2. Full-Bleed Panorama Presentation (if 3rd image exists) */}
      {fullImageList.length > 2 && (
        <div className="space-y-4">
          <div
            onClick={() => openLightbox(2)}
            className="group cursor-pointer relative aspect-[16/9] md:aspect-[21/9] w-full overflow-hidden bg-neutral-900 shadow-xl"
          >
            <Image
              src={fullImageList[2].url}
              alt={fullImageList[2].caption || title}
              fill
              quality={90}
              sizes="100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <span className="p-3 rounded-full bg-white text-black shadow-xl">
                <Maximize2 size={18} />
              </span>
            </div>
            {fullImageList[2].caption && (
              <div className="absolute bottom-4 left-4 text-white text-xs font-mono tracking-widest uppercase bg-black/60 px-3 py-1.5">
                {fullImageList[2].caption}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Interactive Gallery Carousel / Slider */}
      <div className="space-y-6 pt-12 border-t border-black/10 dark:border-white/10">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block mb-1">
              Full Archive Carousel
            </span>
            <h3 className="font-serif text-2xl font-light text-noir-900 dark:text-offwhite">
              Slide Through All Frames ({fullImageList.length})
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={prevCarousel}
              className="p-3 border border-black/20 dark:border-white/20 rounded-full hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
              aria-label="Previous slide"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={nextCarousel}
              className="p-3 border border-black/20 dark:border-white/20 rounded-full hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
              aria-label="Next slide"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Carousel Active Frame */}
        <div
          onClick={() => openLightbox(carouselIdx)}
          className="group cursor-pointer relative aspect-[16/10] md:aspect-[16/9] w-full overflow-hidden bg-neutral-900 shadow-2xl"
        >
          <Image
            src={fullImageList[carouselIdx].url}
            alt={fullImageList[carouselIdx].caption || "Frame"}
            fill
            sizes="100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white bg-black/60 backdrop-blur-sm p-4">
            <span className="text-xs font-mono tracking-widest uppercase">
              Frame {String(carouselIdx + 1).padStart(2, "0")} / {String(fullImageList.length).padStart(2, "0")}
            </span>
            {fullImageList[carouselIdx].caption && (
              <span className="text-xs font-serif italic max-w-md truncate">
                {fullImageList[carouselIdx].caption}
              </span>
            )}
            <span className="text-xs font-mono tracking-widest flex items-center gap-1">
              <Eye size={12} /> Inspect
            </span>
          </div>
        </div>

        {/* Thumbnail Filmstrip */}
        <div className="flex items-center gap-3 overflow-x-auto pb-4 scrollbar-none">
          {fullImageList.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setCarouselIdx(idx)}
              className={`relative flex-shrink-0 w-24 h-16 md:w-32 md:h-20 overflow-hidden transition-all ${
                carouselIdx === idx
                  ? "ring-2 ring-forest scale-105 opacity-100"
                  : "opacity-50 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt={`Thumb ${idx + 1}`}
                fill
                className="object-cover"
                sizes="120px"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Component */}
      <Lightbox
        images={fullImageList}
        currentIndex={currentIdx}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNavigate={(idx) => setCurrentIdx(idx)}
      />
    </div>
  );
}

