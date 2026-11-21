"use client";

import React from "react";

interface PackageTier {
  name: string;
  id: string;
  price: string;
  description: string;
  features: string[];
  featured: boolean;
  ctaText: string;
  whatsappMsg: string;
}

export default function Packages() {
  const tiers: PackageTier[] = [
    {
      name: "Graduation Session",
      id: "tier-graduation",
      price: "Rp 1.5M",
      description: "Celebrate academic achievements with high-end editorial and candid group portraits.",
      features: [
        "2 hours photoshoot session",
        "1 professional photographer",
        "25 fully edited premium photos",
        "All high-res digital files via Google Drive link",
        "Signature custom typography overlay banner design",
      ],
      featured: false,
      ctaText: "Book Session",
      whatsappMsg: "Hi Delapanbelas.pro! I would like to book a Graduation Session package.",
    },
    {
      name: "Video Angkatan / Event",
      id: "tier-video-angkatan",
      price: "Rp 6.0M",
      description: "A comprehensive class documentation and event documentary that captures lifelong friendships.",
      features: [
        "Full day coverage (up to 8 hours)",
        "2 videographers + drone pilot support",
        "3-5 mins premium cinematic main film",
        "1 min Reels/TikTok highlight edit",
        "High fidelity audio recording + typographic branding campaign",
      ],
      featured: true,
      ctaText: "Inquire Video Package",
      whatsappMsg: "Hi Delapanbelas.pro! I am interested in the Video Angkatan / Event package.",
    },
    {
      name: "Engagement / Couple",
      id: "tier-engagement",
      price: "Rp 3.0M",
      description: "Intimate and cinematic couple session focusing on raw connection, soft lighting, and detail.",
      features: [
        "4 hours photo & video session",
        "2 photographers / cinematographers",
        "40 fully edited premium photos",
        "Custom moodboard consultation",
        "1 min cinematic video teaser included",
      ],
      featured: false,
      ctaText: "Book Couple Session",
      whatsappMsg: "Hi Delapanbelas.pro! I would like to book an Engagement / Couple package.",
    },
  ];

  return (
    <section id="packages" className="py-24 bg-forest-950/60 border-t border-forest-900/30 relative">
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-forest-800/30 blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-xs font-semibold tracking-[0.25em] uppercase text-gold block mb-4">
            Rates & Packages
          </span>
          <h2 className="font-serif text-4xl md:text-6xl font-bold tracking-tight text-cream-100 mb-6">
            Invest in Your Memories
          </h2>
          <p className="text-sm md:text-base text-cream-100/60 leading-relaxed uppercase tracking-wider">
            Clear, straightforward pricing for editorial-grade photoshoots, video coverage, and campaign layouts.
          </p>
        </div>

        {/* Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {tiers.map((tier) => (
            <div
              key={tier.id}
              className={`rounded-2xl p-8 md:p-10 border transition-all duration-500 flex flex-col justify-between ${
                tier.featured
                  ? "bg-gradient-to-b from-forest-900 to-forest-950 border-gold shadow-2xl shadow-gold/10 scale-105 md:scale-105 z-10"
                  : "bg-forest-900/20 hover:bg-forest-900/30 border-forest-900/60 hover:border-forest-800 scale-100"
              }`}
            >
              <div>
                {/* Featured Badge */}
                {tier.featured && (
                  <span className="inline-block text-[9px] font-bold tracking-[0.2em] uppercase text-gold bg-gold/10 px-3 py-1 rounded-full border border-gold/20 mb-6">
                    Most Popular
                  </span>
                )}

                <h3 className="font-serif text-2xl font-bold text-cream-100 mb-2">
                  {tier.name}
                </h3>
                <p className="text-xs text-cream-100/60 leading-relaxed mb-6 h-12">
                  {tier.description}
                </p>

                {/* Price */}
                <div className="flex items-baseline gap-1 mb-8 border-b border-forest-900/40 pb-6">
                  <span className="text-4xl md:text-5xl font-serif font-extrabold text-gold tracking-tight">
                    {tier.price}
                  </span>
                  <span className="text-xs text-forest-400 font-sans tracking-widest uppercase ml-1">
                    / Package
                  </span>
                </div>

                {/* Features List */}
                <ul className="space-y-4 mb-8">
                  {tier.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-xs text-cream-150">
                      <svg
                        className="w-4 h-4 text-gold shrink-0 mt-0.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA Button */}
              <a
                href={`https://wa.me/+6283806123055?text=${encodeURIComponent(tier.whatsappMsg)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full py-3.5 rounded-full font-semibold tracking-widest uppercase transition-all duration-300 text-center text-xs flex items-center justify-center gap-2 ${
                  tier.featured
                    ? "bg-gold hover:bg-gold-hover text-forest-950 shadow-lg shadow-gold/25"
                    : "bg-forest-900 border border-forest-800 text-cream-100 hover:bg-gold hover:text-forest-950 hover:border-gold"
                }`}
              >
                {tier.ctaText}
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
