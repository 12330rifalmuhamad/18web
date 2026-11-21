"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { Project } from "@/lib/types";

export default function SelectedProjects({ projects }: { projects: Project[] }) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const featuredList = projects.filter((p) => p.featured).slice(0, 4);

  return (
    <section className="py-24 md:py-36 bg-white dark:bg-noir-900 border-t border-black/5 dark:border-white/5 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 md:mb-24">
          <div>
            <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block mb-3">
              Curated Selection
            </span>
            <h2 className="font-serif text-3xl md:text-5xl lg:text-6xl font-light text-noir-900 dark:text-offwhite">
              Selected <span className="italic font-normal">Stories</span>
            </h2>
          </div>

          <Link
            href="/portfolio"
            className="group inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-noir-900 dark:text-offwhite font-medium hover:text-forest transition-colors"
          >
            <span>View All Works ({projects.length})</span>
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Editorial Project Grid - Alternating Large Landscape & Elegant Portrait compositions */}
        <div className="space-y-24 md:space-y-36">
          {featuredList.map((project, idx) => {
            const isEven = idx % 2 === 0;

            return (
              <div
                key={project.id}
                onMouseEnter={() => setHoveredId(project.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-14 items-center ${
                  isEven ? "" : "lg:flex-row-reverse"
                }`}
              >
                {/* Visual Image Presentation - 70-80% visual width */}
                <div
                  className={`lg:col-span-8 ${
                    isEven ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <Link href={`/portfolio/${project.slug}`} className="block group">
                    <div className="relative aspect-[4/3] md:aspect-[16/10] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-800 shadow-xl shadow-black/5">
                      <Image
                        src={project.coverImage}
                        alt={project.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 66vw"
                        className="object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors duration-500" />
                      
                      {/* Floating Case Study Pill on Hover */}
                      <div className="absolute bottom-6 right-6 px-4 py-2 bg-white/90 dark:bg-black/90 backdrop-blur-md rounded-full text-[10px] uppercase tracking-widest text-noir-900 dark:text-white flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <span>Read Case Study</span>
                        <ArrowUpRight size={12} />
                      </div>
                    </div>
                  </Link>
                </div>

                {/* Minimalist Editorial Metadata (15-20% text) */}
                <div
                  className={`lg:col-span-4 ${
                    isEven ? "lg:order-2" : "lg:order-1"
                  }`}
                >
                  <div className="max-w-md">
                    <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.25em] font-mono text-noir-400 mb-3">
                      <span>{project.category}</span>
                      <span>•</span>
                      <span>{project.location}</span>
                    </div>

                    <h3 className="font-serif text-2xl md:text-4xl text-noir-900 dark:text-offwhite font-normal leading-tight mb-4">
                      <Link
                        href={`/portfolio/${project.slug}`}
                        className="hover:text-forest transition-colors"
                      >
                        {project.title}
                      </Link>
                    </h3>

                    <p className="text-xs md:text-sm text-noir-500 dark:text-noir-300 font-sans font-light leading-relaxed mb-6">
                      {project.description}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-black/10 dark:border-white/10 text-[11px] font-mono uppercase tracking-widest text-noir-400">
                      <span>{project.date}</span>
                      {project.client && <span>{project.client}</span>}
                    </div>

                    <div className="mt-6">
                      <Link
                        href={`/portfolio/${project.slug}`}
                        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-medium text-noir-900 dark:text-offwhite border-b border-noir-900 dark:border-offwhite pb-1 hover:text-forest hover:border-forest transition-colors"
                      >
                        <span>Explore Story</span>
                        <ArrowUpRight size={13} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

