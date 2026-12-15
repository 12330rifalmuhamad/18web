"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Eye } from "lucide-react";
import Lightbox from "./Lightbox";
import { GalleryImage, ScatterItem } from "@/lib/types";

interface Props {
  items?: ScatterItem[];
  headline?: string;
  subtitle?: string;
}

const slotStyles = [
  { posClass: "lg:top-[4%] lg:left-[18%]", widthClass: "w-[110px] md:w-[130px] lg:w-[150px]", heightClass: "h-[140px] md:h-[160px] lg:h-[180px]" },
  { posClass: "lg:top-[6%] lg:left-[30%]", widthClass: "w-[100px] md:w-[110px] lg:w-[125px]", heightClass: "h-[130px] md:h-[150px] lg:h-[165px]" },
  { posClass: "lg:top-[22%] lg:left-[5%]", widthClass: "w-[150px] md:w-[180px] lg:w-[200px]", heightClass: "h-[190px] md:h-[220px] lg:h-[250px]" },
  { posClass: "lg:top-[40%] lg:left-[26%]", widthClass: "w-[170px] md:w-[200px] lg:w-[220px]", heightClass: "h-[220px] md:h-[260px] lg:h-[280px]" },
  { posClass: "lg:top-[56%] lg:left-[11%]", widthClass: "w-[160px] md:w-[190px] lg:w-[210px]", heightClass: "h-[200px] md:h-[230px] lg:h-[250px]" },
  { posClass: "lg:top-[34%] lg:left-[50%]", widthClass: "w-[100px] md:w-[115px] lg:w-[130px]", heightClass: "h-[130px] md:h-[145px] lg:h-[160px]" },
  { posClass: "lg:top-[34%] lg:left-[61%]", widthClass: "w-[100px] md:w-[115px] lg:w-[130px]", heightClass: "h-[130px] md:h-[145px] lg:h-[160px]" },
  { posClass: "lg:top-[12%] lg:left-[69%]", widthClass: "w-[200px] md:w-[240px] lg:w-[270px]", heightClass: "h-[270px] md:h-[320px] lg:h-[360px]" },
  { posClass: "lg:top-[58%] lg:left-[60%]", widthClass: "w-[170px] md:w-[200px] lg:w-[220px]", heightClass: "h-[230px] md:h-[270px] lg:h-[300px]" },
  { posClass: "lg:top-[52%] lg:left-[83%]", widthClass: "w-[150px] md:w-[180px] lg:w-[195px]", heightClass: "h-[200px] md:h-[235px] lg:h-[260px]" },
];

const fallbackItems: ScatterItem[] = [
  {
    id: "sc-1",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882951/public/18web/vklgdi0floutwc7kdvbi.jpg",
    title: "Emerald Vows",
    caption: "Twin silver wedding bands resting along a deep emerald palm frond",
    category: "Wedding",
  },
  {
    id: "sc-2",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882497/ytt48xwpay0goybn2vck.jpg",
    title: "Ribbon & Emblem",
    caption: "Pastel lace kebaya paired with the UNSIKA honor stole emblem",
    category: "Graduation",
  },
  {
    id: "sc-3",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882923/public/18web/c23gzecvtp3kggqq27ej.jpg",
    title: "Quiet Devotion",
    caption: "Monochrome forest study in unscripted tenderness and poised stillness",
    category: "Prewedding",
  },
  {
    id: "sc-4",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882502/mmawpdqimw3qlpnsyhja.jpg",
    title: "Academic Heirloom",
    caption: "Maroon UNSIKA diploma folio, honor stole, and ivory heels on morning turf",
    category: "Still Life",
  },
  {
    id: "sc-5",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882497/ihvhl3th0gztkf4gfxkf.jpg",
    title: "Corridor Radiance",
    caption: "Natural corridor light celebrating graduation honors at UBP Karawang",
    category: "Graduation",
  },
  {
    id: "sc-6",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882497/odfw7s3zsdfwpywa0y9t.jpg",
    title: "Lace & Medallion",
    caption: "Intricate ivory brocade texture beneath ceremonial purple honor ribbon",
    category: "Detail",
  },
  {
    id: "sc-7",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882496/letvdj6iro2ylgkpzcxi.jpg",
    title: "Monochrome Honor",
    caption: "Tonal black-and-white study of academic sash typography and poise",
    category: "Portrait",
  },
  {
    id: "sc-8",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795439567/xuxalzi1ru2t9i69gyzy.jpg",
    title: "Trail Momentum",
    caption: "Sunlit forest ATV expedition captured mid-stride with natural vitality",
    category: "Outdoor Event",
  },
  {
    id: "sc-9",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795439404/18web/eof7npoj3injcrkmkddj.jpg",
    title: "Woodland Focus",
    caption: "Atmospheric portrait amid tactical outdoor team building",
    category: "Documentary",
  },
  {
    id: "sc-10",
    url: "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882936/public/18web/hf0a0ltk7gt5vcbng0cv.jpg",
    title: "Diagonal Study",
    caption: "Editorial geometric framing honoring milestone achievement",
    category: "Graduation",
  },
];

export default function EditorialScatterGrid({
  items,
  headline = "The Scattered Archive",
  subtitle = "Delapanbelas Project asymmetric tapestry celebrating light, fabric, and human expression. Click any composition to inspect in high resolution.",
}: Props) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);

  const activeItems = items && items.length > 0 ? items : fallbackItems;

  const scatterImages = activeItems.map((photo, idx) => ({
    ...photo,
    ...slotStyles[idx % slotStyles.length],
  }));

  const openPhoto = (idx: number) => {
    setSelectedIdx(idx);
    setLightboxOpen(true);
  };

  return (
    <section id="editorial-canvas" className="py-24 md:py-36 bg-offwhite dark:bg-noir-950 transition-colors duration-500 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12 mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-black/10 dark:border-white/10 pb-8">
          <div>
            <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-forest dark:text-emerald-400 block mb-3 font-medium">
              Editorial Showcase
            </span>
            <h2 className="font-serif text-3xl md:text-5xl font-light text-noir-900 dark:text-offwhite">
              The Scattered <span className="italic font-normal">Archive</span>
            </h2>
          </div>
          <p className="text-xs md:text-sm text-noir-500 dark:text-noir-300 font-sans max-w-md leading-relaxed tracking-wide">
            Delapanbelas Project asymmetric tapestry celebrating light, fabric, and human expression. Click any composition to inspect in high resolution.
          </p>
        </div>
      </div>

      {/* Large Editorial Scattered Canvas (Desktop / Tablet) */}
      <div className="hidden lg:block relative max-w-7xl mx-auto h-[1050px] w-full px-6">
        {scatterImages.map((photo, idx) => (
          <div
            key={photo.id}
            onClick={() => openPhoto(idx)}
            className={`absolute ${photo.posClass} ${photo.widthClass} ${photo.heightClass} cursor-pointer group transition-all duration-700 ease-out hover:z-30 hover:scale-105`}
          >
            <div className="relative w-full h-full shadow-[0_15px_35px_rgba(0,0,0,0.08)] dark:shadow-[0_15px_35px_rgba(0,0,0,0.4)] overflow-hidden bg-neutral-200 dark:bg-neutral-800 border border-transparent group-hover:border-forest/40 transition-colors duration-500">
              <Image
                src={photo.url}
                alt={photo.title}
                fill
                sizes="(max-width: 1200px) 30vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/95 via-forest-surface/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3.5 text-white">
                <span className="text-[8px] uppercase tracking-[0.2em] font-mono text-emerald-300">
                  {photo.category}
                </span>
                <span className="font-serif text-xs italic tracking-wide text-white">
                  {photo.title}
                </span>
                <span className="mt-1 flex items-center gap-1 text-[9px] uppercase tracking-widest text-emerald-200">
                  <Eye size={10} className="text-emerald-400" /> View Full
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Responsive Grid for Mobile & Tablet */}
      <div className="lg:hidden max-w-7xl mx-auto px-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
        {scatterImages.map((photo, idx) => (
          <div
            key={photo.id}
            onClick={() => openPhoto(idx)}
            className="group cursor-pointer flex flex-col"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-200 dark:bg-neutral-800 mb-2">
              <Image
                src={photo.url}
                alt={photo.title}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <span className="text-[8px] uppercase tracking-[0.2em] font-mono text-noir-400">
              {photo.category}
            </span>
            <span className="font-serif text-xs text-noir-900 dark:text-offwhite truncate">
              {photo.title}
            </span>
          </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      <Lightbox
        images={scatterImages}
        currentIndex={selectedIdx}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNavigate={(idx) => setSelectedIdx(idx)}
      />
    </section>
  );
}
