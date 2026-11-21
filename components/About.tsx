"use client";

import React from "react";

export default function About() {
  const stats = [
    { label: "Selected Posts", value: "22" },
    { label: "Community Followers", value: "143" },
    { label: "Verified Projects", value: "100+" },
    { label: "Clients Served", value: "50+" },
  ];

  const services = [
    {
      title: "Photography",
      description: "Fine art graduation sessions, intimate engagements, editorial portraits, and comprehensive school event photoshoots designed to stand the test of time.",
      icon: (
        <svg className="w-6 h-6 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      title: "Videography",
      description: "High-end cinematic video angkatan (class documentation videos), graduation aftermovies, event coverage, and commercial branding Reels tailored for maximum digital engagement.",
      icon: (
        <svg className="w-6 h-6 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      title: "Creative Direction",
      description: "Providing unified aesthetic themes, typographic branding visual campaigns (such as our signature green-gold layouts), storyboards, and editorial content direction.",
      icon: (
        <svg className="w-6 h-6 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 .364l-.707 .707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548 .547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      ),
    },
  ];

  return (
    <section id="about" className="py-24 bg-forest-950/60 relative">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Visual Presentation */}
          <div className="relative">
            {/* Background Accent Card */}
            <div className="absolute inset-0 bg-forest-900 border border-forest-800 rounded-2xl -rotate-3 translate-x-4 translate-y-4 -z-10" />
            
            {/* Primary Grid Card */}
            <div className="bg-forest-900/40 backdrop-blur-sm border border-forest-800/80 rounded-2xl p-8 md:p-12 relative overflow-hidden">
              <div className="flex items-center gap-4 mb-8">
                {/* Logo Portrait representation */}
                <div className="w-16 h-16 rounded-full bg-forest-900 border border-forest-700 flex items-center justify-center font-serif text-xl font-bold text-cream-150">
                  DB.
                </div>
                <div>
                  <h3 className="font-serif text-2xl font-bold text-cream-100">
                    delapanbelas.pro
                  </h3>
                  <span className="text-xs uppercase tracking-widest text-forest-300">
                    We make ideas work
                  </span>
                </div>
              </div>

              <blockquote className="font-serif text-lg md:text-xl italic text-cream-100/90 leading-relaxed mb-8 border-l-2 border-gold pl-4">
                &ldquo;Based in Karawang, Indonesia, we are a collective of visual artists dedicated to capturing achievements, milestones, and celebrations with an editorial-grade aesthetic.&rdquo;
              </blockquote>

              {/* Instagram Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 border-t border-forest-900/50">
                {stats.map((stat, idx) => (
                  <div key={idx} className="text-center sm:text-left">
                    <div className="text-2xl md:text-3xl font-extrabold text-gold tracking-tight">
                      {stat.value}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-forest-300 mt-1">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Text Description & Services */}
          <div>
            <span className="text-xs font-semibold tracking-widest uppercase text-gold block mb-4">
              Who We Are
            </span>
            <h2 className="font-serif text-4xl md:text-5xl font-bold tracking-tight text-cream-100 mb-6 leading-tight">
              Crafting premium visual campaigns for your milestones.
            </h2>
            <p className="text-sm md:text-base text-cream-100/70 leading-relaxed mb-12">
              Whether documenting high school graduations, university convocations, intimate engagements, or custom event experiences, we prioritize visual excellence. We treat every shoot as an art piece, aligning typography, lighting, and composition to showcase your authentic stories.
            </p>

            {/* Services List */}
            <div className="space-y-8">
              {services.map((service, idx) => (
                <div key={idx} className="flex gap-4 items-start group">
                  <div className="p-3 bg-forest-900 border border-forest-800 rounded-xl group-hover:bg-gold group-hover:border-gold transition-all duration-300">
                    <div className="group-hover:scale-110 group-hover:text-forest-950 transition-all duration-300">
                      {service.icon}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-lg font-bold tracking-wide text-cream-100 mb-2 group-hover:text-gold transition-colors duration-300">
                      {service.title}
                    </h4>
                    <p className="text-sm text-cream-100/60 leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
