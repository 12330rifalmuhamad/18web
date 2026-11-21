"use client";

import React, { useState } from "react";

interface PortfolioItem {
  id: string;
  type: "image" | "graphic" | "video";
  title: string;
  category: "Graduation" | "Event" | "Engagement" | "Video Angkatan";
  image?: string;
  videoUrl?: string;
  graphicText?: string;
  description: string;
}

interface PortfolioGridProps {
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

export default function PortfolioGrid({ activeCategory, onSelectCategory }: PortfolioGridProps) {
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);

  const portfolioItems: PortfolioItem[] = [
    {
      id: "1",
      type: "video",
      title: "Navahamsa Celebration",
      category: "Video Angkatan",
      image: "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=600&auto=format&fit=crop",
      videoUrl: "https://www.youtube.com/embed/fWGi2ue7afc",
      description: "Documentary cinematic video for the graduation celebration event of SMK Insan Tazakka. Capturing lifelong memories.",
    },
    {
      id: "2",
      type: "graphic",
      title: "Navahamsa Celebration Graphic",
      category: "Video Angkatan",
      graphicText: "NAVAHAMSA CELEBRATION SMK INSAN TAZAKKA",
      description: "Branding and typography campaign design for SMK Insan Tazakka graduation event.",
    },
    {
      id: "3",
      type: "image",
      title: "SMK Insan Tazakka Group Portrait",
      category: "Video Angkatan",
      image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=600&auto=format&fit=crop",
      description: "Class group portrait capturing the synergy and connection of high school friends.",
    },
    {
      id: "4",
      type: "image",
      title: "Graduation Portrait Cumlaude",
      category: "Graduation",
      image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=600&auto=format&fit=crop",
      description: "Fine art portrait of a Cumlaude graduate, celebrating academic achievements.",
    },
    {
      id: "5",
      type: "image",
      title: "Black & White Graduate Portrait",
      category: "Graduation",
      image: "https://images.unsplash.com/photo-1627556704353-016dd91290bb?q=80&w=600&auto=format&fit=crop",
      description: "Editorial black and white portrait focusing on detail, expression, and standard of excellence.",
    },
    {
      id: "6",
      type: "graphic",
      title: "Unsika Subhakti Graduation Graphic",
      category: "Graduation",
      graphicText: "GRADUATIONS UNSIKA SUBHAKTI",
      description: "Post publication graphic layout design for UNSIKA Subhakti graduation sessions.",
    },
    {
      id: "7",
      type: "image",
      title: "Nisa & Fathir Engagement Portrait",
      category: "Engagement",
      image: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=600&auto=format&fit=crop",
      description: "Stunning cinematic black and white engagement session showing raw intimacy.",
    },
    {
      id: "8",
      type: "graphic",
      title: "Engagement Nisa & Fathir Graphic",
      category: "Engagement",
      graphicText: "ENGAGEMENT NISA & FATHIR",
      description: "Custom editorial typographical visual identity for the couple Nisa & Fathir.",
    },
    {
      id: "9",
      type: "image",
      title: "Nisa & Fathir Outdoors Portrait",
      category: "Engagement",
      image: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=600&auto=format&fit=crop",
      description: "Candid engagement outdoor photoshoot session with soft romantic lighting.",
    },
    {
      id: "10",
      type: "graphic",
      title: "Graduation Telkom-U Ira Graphic",
      category: "Graduation",
      graphicText: "GRADUATION TELKOM-U IRA",
      description: "Branding visual designed for Telkom University's graduate Ira's campaign photoshoot.",
    },
    {
      id: "11",
      type: "image",
      title: "Graduation Portrait Outdoor Greenery",
      category: "Graduation",
      image: "https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=600&auto=format&fit=crop",
      description: "Vibrant graduation portfolio shot reflecting outdoor greenery and authentic smiles.",
    },
    {
      id: "12",
      type: "graphic",
      title: "Graduation Unsika Delta Graphic",
      category: "Graduation",
      graphicText: "GRADUATION UNSIKA DELTA",
      description: "Minimalist typographical branding layout for the graduation session of UNSIKA Delta group.",
    },
    {
      id: "13",
      type: "video",
      title: "Graduation Aftermovie",
      category: "Graduation",
      image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=600&auto=format&fit=crop",
      videoUrl: "https://www.youtube.com/embed/40-svhotEys",
      description: "Cinematic documentation and graduation aftermovie capturing emotions and speeches.",
    },
    {
      id: "14",
      type: "video",
      title: "Class Documentary Film",
      category: "Video Angkatan",
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&auto=format&fit=crop",
      videoUrl: "https://www.youtube.com/embed/PGcI5ye5d3Y",
      description: "A story-driven documentary highlight reel of high school memories and friendships.",
    },
  ];

  const categories = ["All", "Graduation", "Event", "Engagement", "Video Angkatan"];

  const filteredItems = activeCategory === "All"
    ? portfolioItems
    : portfolioItems.filter(item => item.category === activeCategory);

  return (
    <section id="portfolio" className="py-24 bg-forest-950">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <h2 className="font-serif text-4xl md:text-6xl font-bold tracking-tight text-cream-100 mb-4">
              Selected Works
            </h2>
            <p className="text-sm tracking-widest uppercase text-forest-400">
              Showcasing visual quality and storytelling
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2 md:gap-3 border-b border-forest-900/40 pb-2 md:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => onSelectCategory(cat)}
                className={`px-4 py-2 text-xs font-semibold tracking-widest uppercase rounded-full transition-all duration-300 ${
                  activeCategory === cat
                    ? "bg-gold text-forest-950 shadow-md shadow-gold/20"
                    : "text-cream-100/60 hover:text-cream-100 hover:bg-forest-900/30"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Portfolio Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className="group aspect-square relative rounded-xl overflow-hidden cursor-pointer shadow-lg shadow-black/25 bg-forest-900/30 border border-forest-900/20 transform hover:-translate-y-1 transition-all duration-500 hover:shadow-2xl hover:shadow-black/50"
            >
              {/* Card Contents */}
              {item.type === "graphic" ? (
                /* Graphic Card: Green gradient background with serif typography */
                <div className="absolute inset-0 bg-gradient-to-br from-forest-900 to-forest-950 p-8 flex flex-col justify-between items-center text-center">
                  <div className="w-full text-left font-serif text-[10px] tracking-[0.2em] text-gold uppercase">
                    Delapan Belas.
                  </div>
                  <div className="font-serif text-2xl md:text-3xl font-extrabold tracking-tight text-cream-100 uppercase max-w-xs leading-none">
                    {item.graphicText}
                  </div>
                  <div className="w-full text-right text-[8px] tracking-[0.25em] text-forest-400 uppercase font-sans">
                    {item.category}
                  </div>
                </div>
              ) : (
                /* Image/Video Card */
                <div className="absolute inset-0 w-full h-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover grayscale brightness-90 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-in-out"
                  />
                  {/* Instagram Video Icon Overlay */}
                  {item.type === "video" && (
                    <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm p-2 rounded-full border border-white/10 text-cream-100">
                      <svg
                        className="w-4 h-4"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm11.293 8.707l-2.828-2.828A1 1 0 009 9.586v4.828a1 1 0 001.707.707l2.828-2.828a1 1 0 000-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              )}

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-forest-950/90 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-8 text-cream-100">
                <div>
                  <span className="text-[10px] font-semibold tracking-widest uppercase text-gold">
                    {item.category}
                  </span>
                  <h3 className="font-serif text-xl font-bold tracking-wide mt-2">
                    {item.title}
                  </h3>
                </div>
                <div>
                  <p className="text-xs text-cream-100/70 line-clamp-3 mb-4 leading-relaxed">
                    {item.description}
                  </p>
                  <span className="text-xs font-semibold tracking-widest uppercase text-cream-100 group-hover:text-gold flex items-center gap-1 transition-colors duration-300">
                    View Project
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modal Lightbox */}
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-fade-in">
            <div className="relative max-w-4xl w-full bg-forest-900 border border-forest-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]">
              {/* Close Button */}
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 z-10 p-2 bg-black/60 hover:bg-gold hover:text-forest-950 text-cream-100 rounded-full transition-colors duration-300"
                aria-label="Close modal"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {/* Media Container */}
              <div className="w-full md:w-3/5 aspect-square md:aspect-auto bg-black flex items-center justify-center relative">
                {selectedItem.type === "graphic" ? (
                  <div className="w-full h-full bg-gradient-to-br from-forest-900 to-forest-950 p-12 flex flex-col justify-between items-center text-center">
                    <span className="font-serif text-sm tracking-[0.25em] text-gold uppercase">
                      Delapan Belas.
                    </span>
                    <h4 className="font-serif text-3xl md:text-5xl font-extrabold tracking-tight text-cream-100 uppercase leading-none max-w-md">
                      {selectedItem.graphicText}
                    </h4>
                    <span className="text-[10px] tracking-[0.3em] text-forest-400 uppercase">
                      {selectedItem.category}
                    </span>
                  </div>
                ) : selectedItem.type === "video" && selectedItem.videoUrl ? (
                  <div className="w-full h-full min-h-[300px] md:min-h-[450px] aspect-video">
                    <iframe
                      width="100%"
                      height="100%"
                      src={selectedItem.videoUrl}
                      title={selectedItem.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    ></iframe>
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.title}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              {/* Sidebar Description */}
              <div className="w-full md:w-2/5 p-6 md:p-8 flex flex-col justify-between bg-forest-950">
                <div>
                  <span className="text-xs font-semibold tracking-widest uppercase text-gold">
                    {selectedItem.category}
                  </span>
                  <h3 className="font-serif text-2xl md:text-3xl font-bold tracking-tight text-cream-100 mt-2 mb-4 leading-tight">
                    {selectedItem.title}
                  </h3>
                  <p className="text-sm text-cream-100/70 leading-relaxed mb-6">
                    {selectedItem.description}
                  </p>
                </div>

                <div className="pt-6 border-t border-forest-900/50">
                  <a
                    href="#contact"
                    onClick={() => setSelectedItem(null)}
                    className="w-full py-3 bg-gold hover:bg-gold-hover text-forest-950 font-bold tracking-widest uppercase rounded-full transition-colors duration-300 flex items-center justify-center gap-2 text-xs"
                  >
                    Inquire for Package
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
