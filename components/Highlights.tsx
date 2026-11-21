"use client";

import React from "react";

interface Highlight {
  id: string;
  name: string;
  image: string;
  category: string; // for filtering the portfolio, or 'contact' to scroll to contact
}

interface HighlightsProps {
  onSelectCategory: (category: string) => void;
  activeCategory: string;
}

export default function Highlights({ onSelectCategory, activeCategory }: HighlightsProps) {
  const highlights: Highlight[] = [
    {
      id: "video-angkatan",
      name: "Video Angkatan",
      image: "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=300&auto=format&fit=crop",
      category: "Video Angkatan",
    },
    {
      id: "graduation",
      name: "Graduation",
      image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=300&auto=format&fit=crop",
      category: "Graduation",
    },
    {
      id: "event",
      name: "Event",
      image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=300&auto=format&fit=crop",
      category: "Event",
    },
    {
      id: "contact",
      name: "Contact us!",
      image: "", // We can use a solid green background with text
      category: "contact",
    },
  ];

  const handleClick = (highlight: Highlight) => {
    if (highlight.category === "contact") {
      const contactSec = document.getElementById("contact");
      if (contactSec) contactSec.scrollIntoView({ behavior: "smooth" });
    } else {
      onSelectCategory(highlight.category);
      const portfolioSec = document.getElementById("portfolio");
      if (portfolioSec) portfolioSec.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="highlights" className="py-20 bg-forest-950/40 border-y border-forest-900/30">
      <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
        <h2 className="font-serif text-3xl md:text-5xl font-bold tracking-tight text-cream-100 mb-4">
          Highlights
        </h2>
        <p className="text-sm tracking-widest uppercase text-forest-400 mb-12">
          Click to explore our specialties
        </p>

        {/* Highlights Row */}
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16">
          {highlights.map((item) => {
            const isActive = activeCategory === item.category;
            return (
              <button
                key={item.id}
                onClick={() => handleClick(item)}
                className="flex flex-col items-center gap-3 group focus:outline-none transition-transform duration-300 hover:scale-105"
              >
                {/* Outer Ring */}
                <div
                  className={`w-24 h-24 md:w-28 md:h-28 rounded-full p-[3px] transition-all duration-300 ${
                    isActive
                      ? "ring-4 ring-gold"
                      : "ring-2 ring-forest-800 group-hover:ring-forest-600"
                  }`}
                >
                  {/* Circle Image or Text */}
                  {item.image ? (
                    <div className="w-full h-full rounded-full overflow-hidden bg-forest-900 border-2 border-forest-950 relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover grayscale brightness-90 group-hover:grayscale-0 transition-all duration-500"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-full rounded-full bg-forest-800 border-2 border-forest-950 flex items-center justify-center text-center p-2 font-serif text-[10px] md:text-xs font-semibold uppercase text-cream-200 tracking-wider">
                      Contact us!
                    </div>
                  )}
                </div>

                {/* Name */}
                <span
                  className={`text-xs md:text-sm font-semibold tracking-widest uppercase transition-colors duration-300 ${
                    isActive || item.category === "contact"
                      ? "text-gold"
                      : "text-cream-100/70 group-hover:text-cream-100"
                  }`}
                >
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
