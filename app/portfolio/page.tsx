"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Eye, ArrowUpRight, Grid, LayoutGrid } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Lightbox from "@/components/Lightbox";
import CustomCursor from "@/components/CustomCursor";
import { Project, GalleryImage } from "@/lib/types";

export default function PortfolioPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"editorial" | "masonry">("editorial");

  // Lightbox state
  const [lightboxImages, setLightboxImages] = useState<GalleryImage[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  useEffect(() => {
    fetch("/api/projects")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setProjects(data.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const categories = [
    "All",
    "Wedding",
    "Prewedding",
    "Portrait",
    "Graduation",
    "Event Documentation",
    "Commercial",
    "Fashion",
    "Product Photography",
    "Street Photography",
    "Travel & Lifestyle",
  ];

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesCategory =
        activeCategory === "All" ||
        p.category.toLowerCase() === activeCategory.toLowerCase();
      const matchesSearch =
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [projects, activeCategory, searchQuery]);

  // Open Lightbox for a specific project's cover or gallery
  const openProjectLightbox = (project: Project, imageIdx = 0) => {
    const allImages: GalleryImage[] = [
      { id: `${project.id}-cover`, url: project.coverImage, caption: `${project.title} — Cover` },
      ...(project.images || []),
    ];
    setLightboxImages(allImages);
    setLightboxIndex(imageIdx);
    setIsLightboxOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-offwhite dark:bg-noir-950 text-noir-900 dark:text-offwhite transition-colors duration-500">
      <CustomCursor />
      <Navbar />

      <main className="flex-grow pt-24 sm:pt-28 md:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          {/* Header Title & Description */}
          <div className="max-w-3xl mb-8 md:mb-12">
            <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-forest dark:text-emerald-400 block mb-2.5 md:mb-3 font-medium">
              Archive & Catalog
            </span>
            <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-light text-noir-900 dark:text-offwhite tracking-tight leading-tight mb-3 md:mb-4">
              Visual <span className="italic font-normal">Portfolio</span>
            </h1>
            <p className="text-xs sm:text-sm text-noir-500 dark:text-noir-300 font-sans max-w-xl leading-relaxed tracking-wide">
              An unscripted exploration of weddings, editorial portraiture, academic milestones, and corporate documentaries.
            </p>
          </div>

          {/* Filtering & Controls Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 md:gap-6 pb-6 md:pb-8 border-b border-black/10 dark:border-white/10 mb-8 md:mb-12">
            {/* Category Pills with Forest Green Accent for Active */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.2em] whitespace-nowrap transition-all duration-300 ${
                    activeCategory === cat
                      ? "bg-forest text-white font-semibold shadow-md shadow-forest/25 ring-1 ring-forest-light"
                      : "bg-black/5 dark:bg-white/5 text-noir-500 dark:text-noir-400 hover:text-forest dark:hover:text-emerald-400"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search Input & Layout Mode Toggle */}
            <div className="flex items-center gap-4">
              <div className="relative flex-1 sm:w-64">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-noir-400 pointer-events-none"
                />
                <input
                  type="text"
                  placeholder="Search project title or city..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-full pl-9 pr-4 py-2 text-xs font-sans tracking-wide text-noir-900 dark:text-offwhite placeholder:text-noir-400 focus:outline-none focus:border-forest"
                />
              </div>

              <div className="flex items-center border border-black/10 dark:border-white/10 rounded-full p-1 bg-white dark:bg-noir-900">
                <button
                  onClick={() => setViewMode("editorial")}
                  className={`p-1.5 rounded-full transition-colors ${
                    viewMode === "editorial"
                      ? "bg-forest text-white shadow-sm"
                      : "text-noir-400 hover:text-forest dark:hover:text-emerald-400"
                  }`}
                  title="Editorial Grid"
                >
                  <Grid size={15} />
                </button>
                <button
                  onClick={() => setViewMode("masonry")}
                  className={`p-1.5 rounded-full transition-colors ${
                    viewMode === "masonry"
                      ? "bg-forest text-white shadow-sm"
                      : "text-noir-400 hover:text-forest dark:hover:text-emerald-400"
                  }`}
                  title="Masonry Gallery"
                >
                  <LayoutGrid size={15} />
                </button>
              </div>
            </div>
          </div>

          {/* Gallery Presentation */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 py-12">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse flex flex-col space-y-3">
                  <div className="bg-neutral-200 dark:bg-neutral-800 aspect-[3/4] w-full" />
                  <div className="h-4 bg-neutral-200 dark:bg-neutral-800 w-2/3" />
                  <div className="h-3 bg-neutral-200 dark:bg-neutral-800 w-1/3" />
                </div>
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-serif text-2xl text-noir-400 italic mb-3">
                No projects found in this category.
              </p>
              <button
                onClick={() => {
                  setActiveCategory("All");
                  setSearchQuery("");
                }}
                className="text-xs uppercase tracking-[0.25em] text-forest underline"
              >
                Reset filters
              </button>
            </div>
          ) : viewMode === "editorial" ? (
            /* Editorial Asymmetric Staggered Grid */
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
              {filteredProjects.map((project, idx) => {
                // Asymmetric column spans
                const isWide = idx % 5 === 0;
                const colSpanClass = isWide
                  ? "md:col-span-12 lg:col-span-8"
                  : idx % 3 === 0
                  ? "md:col-span-6 lg:col-span-4"
                  : "md:col-span-6 lg:col-span-4";

                return (
                  <div key={project.id} className={`${colSpanClass} group flex flex-col`}>
                    <div className="relative aspect-[4/5] md:aspect-[3/4] w-full overflow-hidden bg-neutral-200 dark:bg-neutral-800 shadow-md">
                      <Image
                        src={project.coverImage}
                        alt={project.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 md:group-hover:opacity-100 transition-opacity duration-300 hidden md:flex items-center justify-center gap-3">
                        <button
                          onClick={() => openProjectLightbox(project)}
                          className="p-3 rounded-full bg-white/90 text-noir-900 hover:bg-white hover:scale-110 transition-all shadow-xl"
                          title="Quick Lightbox Preview"
                        >
                          <Eye size={18} />
                        </button>
                        <Link
                          href={`/portfolio/${project.slug}`}
                          className="p-3 rounded-full bg-white/90 text-noir-900 hover:bg-white hover:scale-110 transition-all shadow-xl"
                          title="Read Case Study"
                        >
                          <ArrowUpRight size={18} />
                        </Link>
                      </div>
                      {/* Always-accessible Mobile Tap Controls */}
                      <div className="md:hidden absolute bottom-3 right-3 flex items-center gap-2 z-10">
                        <button
                          onClick={() => openProjectLightbox(project)}
                          className="p-2.5 rounded-full bg-black/65 backdrop-blur-md text-white border border-white/20 shadow-lg"
                          aria-label="Quick Lightbox Preview"
                        >
                          <Eye size={15} />
                        </button>
                        <Link
                          href={`/portfolio/${project.slug}`}
                          className="p-2.5 rounded-full bg-forest/90 backdrop-blur-md text-white border border-white/20 shadow-lg"
                          aria-label="Read Case Study"
                        >
                          <ArrowUpRight size={15} />
                        </Link>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="pt-4 flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] font-mono mb-1">
                          <span className="text-forest dark:text-emerald-400 font-medium">{project.category}</span>
                          <span className="text-noir-300">•</span>
                          <span className="text-noir-400">{project.location}</span>
                        </div>
                        <h3 className="font-serif text-lg md:text-xl text-noir-900 dark:text-offwhite font-normal group-hover:text-forest dark:group-hover:text-emerald-400 transition-colors">
                          <Link href={`/portfolio/${project.slug}`}>
                            {project.title}
                          </Link>
                        </h3>
                      </div>
                      <span className="font-mono text-xs text-noir-400">
                        {project.date.split(" ").pop()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Multi-column Masonry Layout */
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-8 space-y-8">
              {filteredProjects.map((project) => (
                <div key={project.id} className="break-inside-avoid group flex flex-col">
                  <div className="relative w-full overflow-hidden bg-neutral-200 dark:bg-neutral-800 shadow-md">
                    <div className="relative aspect-[3/4] w-full">
                      <Image
                        src={project.coverImage}
                        alt={project.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="hidden md:flex absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 items-center justify-center gap-3">
                      <button
                        onClick={() => openProjectLightbox(project)}
                        className="p-3 rounded-full bg-white/90 text-noir-900 hover:bg-white hover:scale-110 transition-all shadow-xl"
                        title="Quick Lightbox Preview"
                      >
                        <Eye size={18} />
                      </button>
                      <Link
                        href={`/portfolio/${project.slug}`}
                        className="p-3 rounded-full bg-white/90 text-noir-900 hover:bg-white hover:scale-110 transition-all shadow-xl"
                        title="Read Case Study"
                      >
                        <ArrowUpRight size={18} />
                      </Link>
                    </div>
                    <div className="md:hidden absolute bottom-3 right-3 flex items-center gap-2 z-10">
                      <button
                        onClick={() => openProjectLightbox(project)}
                        className="p-2.5 rounded-full bg-black/65 backdrop-blur-md text-white border border-white/20 shadow-lg"
                        aria-label="Quick Lightbox Preview"
                      >
                        <Eye size={15} />
                      </button>
                      <Link
                        href={`/portfolio/${project.slug}`}
                        className="p-2.5 rounded-full bg-forest/90 backdrop-blur-md text-white border border-white/20 shadow-lg"
                        aria-label="Read Case Study"
                      >
                        <ArrowUpRight size={15} />
                      </Link>
                    </div>
                  </div>

                  <div className="pt-3">
                    <span className="text-[9px] uppercase tracking-[0.25em] font-mono text-noir-400 block mb-1">
                      {project.category}
                    </span>
                    <h3 className="font-serif text-base text-noir-900 dark:text-offwhite">
                      <Link href={`/portfolio/${project.slug}`} className="hover:text-forest">
                        {project.title}
                      </Link>
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Lightbox
        images={lightboxImages}
        currentIndex={lightboxIndex}
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        onNavigate={(idx) => setLightboxIndex(idx)}
      />

      <Footer />
    </div>
  );
}

