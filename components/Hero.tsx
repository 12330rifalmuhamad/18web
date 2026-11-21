"use client";

import React, { useState, useEffect } from "react";

export default function Hero() {
  const images = [
    "https://images.unsplash.com/photo-1598006640672-f0cc33c40702?q=80&w=1800&auto=format&fit=crop", // Camera / Creative gear
    "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1800&auto=format&fit=crop", // Group portrait
    "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=1800&auto=format&fit=crop", // Engagement Couple
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [images.length]);

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center bg-forest-950 overflow-hidden pt-20"
    >
      {/* Dynamic Background Slideshow */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {images.map((img, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${
              idx === currentIndex ? "opacity-15" : "opacity-0"
            }`}
            style={{ backgroundImage: `url(${img})` }}
          />
        ))}
      </div>

      {/* Background Graphic Elements */}
      <div className="absolute inset-0 opacity-20 pointer-events-none z-1">
        {/* Soft radial glow */}
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full bg-forest-700/30 blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full bg-forest-800/20 blur-[100px]" />
        
        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#102f1a_1px,transparent_1px),linear-gradient(to_bottom,#102f1a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 text-center flex flex-col items-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-forest-900/60 border border-forest-800/80 mb-8 animate-fade-in">
          <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-cream-200">
            Based in Karawang – Worldwide Reach
          </span>
        </div>

        {/* Main Heading */}
        <h1 className="font-serif text-5xl md:text-8xl lg:text-9xl font-bold tracking-tight text-cream-100 max-w-5xl leading-[1.05] mb-8 select-none">
          WE MAKE <br className="hidden sm:inline" />
          <span className="italic text-gold font-light">IDEAS</span> WORK.
        </h1>

        {/* Subtitle */}
        <p className="text-base md:text-lg text-cream-100/70 max-w-2xl leading-relaxed tracking-wider mb-12 uppercase font-light">
          A photography, videography, and creative direction agency delivering striking visual stories that resonate.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-md">
          <a
            href="#portfolio"
            className="w-full sm:w-auto px-8 py-4 bg-cream-100 hover:bg-gold text-forest-950 font-bold tracking-widest uppercase rounded-full transition-all duration-300 shadow-xl shadow-black/30 hover:shadow-gold/20 flex items-center justify-center gap-2"
          >
            Explore Projects
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </a>
          <a
            href="#contact"
            className="w-full sm:w-auto px-8 py-4 border border-cream-100/20 hover:border-gold hover:text-gold text-cream-100 font-bold tracking-widest uppercase rounded-full transition-all duration-300 backdrop-blur-sm"
          >
            Start a Project
          </a>
        </div>
      </div>

      {/* Floating Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-cream-100/40 hover:text-gold transition-colors duration-300 pointer-events-none">
        <span className="text-[10px] uppercase tracking-[0.25em]">Scroll Down</span>
        <svg
          className="w-5 h-5 animate-bounce"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M19 14l-7 7m0 0l-7-7m7 7V3"
          />
        </svg>
      </div>
    </section>
  );
}
