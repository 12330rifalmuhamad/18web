import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Award, Camera, Compass, Heart, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import { getSettings } from "@/lib/store";

export const revalidate = 0;

export default async function AboutPage() {
  const settings = await getSettings();

  const specialties = [
    { title: "Fine Art Matrimony", desc: "Documenting sacred marital unions across remote islands and historic chapels with cinematic subtlety." },
    { title: "Intimate Love Stories", desc: "Unrushed couple sessions focusing on raw connection, whispered affection, and timeless movement." },
    { title: "Academic Honors", desc: "Elevating graduation milestones from standard cap-and-gown shots to prestigious editorial portraiture." },
    { title: "Haute Couture & Lookbooks", desc: "Collaborating with independent fashion designers to craft campaigns that command visual reverence." },
    { title: "Architectural & Still Life", desc: "Sculptural studies of light, shadow, perfumes, jewelry, and contemplative spaces." },
    { title: "Cultural & Corporate Galas", desc: "Unobtrusive documentation preserving the genuine electricity of milestone gatherings." },
  ];

  const gearList = [
    { category: "Camera Bodies", items: ["Leica M11 (Rangefinder, 60MP)", "Hasselblad X2D 100C (Medium Format)", "Sony A1 & A7R V (Hi-Res Master bodies)"] },
    { category: "Prime Optics", items: ["Leica Summilux-M 35mm f/1.4 ASPH", "Leica Summilux-M 50mm f/1.4 ASPH", "Sony FE 50mm f/1.2 GM", "Sony FE 85mm f/1.4 GM II", "Sony FE 135mm f/1.8 GM"] },
    { category: "Lighting & Modifiers", items: ["Profoto B10X Plus Studio Monolights", "Profoto Deep Silver Umbrellas & Softboxes", "Astera Titan LED Cinematic Tubes"] },
    { category: "Post-Production", items: ["EIZO ColorEdge 4K Calibrated Color Suite", "Custom Hand-Crafted Film Emulsion Tone Curves", "Fine-Art Cotton Rag Hahnemühle Archival Inks"] },
  ];

  const achievements = [
    { year: "2024", title: "Best Wedding & Portrait Collective", org: "Asia Pacific Visual Arts Guild" },
    { year: "2023", title: "Official Exhibition: 'Quiet Shadows'", org: "Jakarta Fine Art Gallery" },
    { year: "2022", title: "Editorial Excellence Feature", org: "Vogue Scandinavia & Harpers Bazaar ID" },
    { year: "2021", title: "Master Class Curator", org: "Delapan Belas Creative Workshop Series" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-offwhite dark:bg-noir-950 text-noir-900 dark:text-offwhite transition-colors duration-500">
      <CustomCursor />
      <Navbar />

      <main className="flex-grow pt-24 sm:pt-28 md:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          {/* Header Tag */}
          <div className="max-w-2xl mb-10 md:mb-16">
            <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-forest dark:text-emerald-400 block mb-3 font-medium">
              About The Studio & Founder
            </span>
            <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-light text-noir-900 dark:text-offwhite leading-tight">
              The Art of Seeing <br />
              <span className="italic font-normal">What Others Feel.</span>
            </h1>
          </div>

          {/* Magazine-Style Hero Spread: Profile & Bio */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start mb-24">
            {/* Photographer Profile Image */}
            <div className="lg:col-span-5 relative">
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-900 shadow-2xl">
                <Image
                  src={settings.founderImage || "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882951/public/18web/vklgdi0floutwc7kdvbi.jpg"}
                  alt={settings.founderName || "Delapan Belas Creative Team"}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-center contrast-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <span className="text-[9px] uppercase tracking-[0.25em] font-mono text-white/70 block mb-1">
                    Creative Direction & Studio
                  </span>
                  <span className="font-serif text-2xl font-light">
                    {settings.founderName || "Delapan Belas Creative Team"}
                  </span>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs font-mono uppercase tracking-widest text-noir-400">
                <span>Studio Delapanbelas / RC</span>
                <span>Est. 2018</span>
              </div>
            </div>

            {/* Biography & Editorial Narrative */}
            <div className="lg:col-span-7 space-y-8">
              <div>
                <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-forest block mb-2">
                  Biography & Origins
                </span>
                <p className="font-serif text-2xl sm:text-3xl text-noir-900 dark:text-offwhite font-light italic leading-relaxed mb-6">
                  {settings.bioShort}
                </p>
                <div className="space-y-4 text-sm sm:text-base text-noir-600 dark:text-noir-300 font-sans font-light leading-relaxed">
                  <p>{settings.bioLong}</p>
                  <p>
                    Rooted in Karawang with commissions spanning West Java, Jakarta, and across Indonesia, we operate with a quiet, intentional footprint. We believe in unhurried pacing: allowing couples, graduates, and teams to breathe naturally, shedding self-consciousness until pure emotional truth remains.
                  </p>
                </div>
              </div>

              {/* Philosophy & Approach Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-8 border-t border-black/10 dark:border-white/10">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Heart size={16} className="text-forest" />
                    <h3 className="font-serif text-lg font-normal text-noir-900 dark:text-offwhite">
                      Philosophy
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-noir-500 dark:text-noir-400 font-sans leading-relaxed">
                    {settings.philosophy}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Compass size={16} className="text-forest" />
                    <h3 className="font-serif text-lg font-normal text-noir-900 dark:text-offwhite">
                      Creative Approach
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-noir-500 dark:text-noir-400 font-sans leading-relaxed">
                    {settings.approach}
                  </p>
                </div>
              </div>

              {/* CTA button */}
              <div className="pt-6">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-3 px-8 py-4 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs uppercase tracking-[0.25em] font-medium hover:bg-forest hover:text-white transition-all shadow-lg"
                >
                  <span>Start a Conversation</span>
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </div>

          {/* Specialties Section */}
          <div className="mb-24 pt-16 border-t border-black/10 dark:border-white/10">
            <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block mb-3">
              Disciplines & Focus
            </span>
            <h2 className="font-serif text-3xl md:text-5xl font-light text-noir-900 dark:text-offwhite mb-12">
              Photography <span className="italic font-normal">Specialties</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {specialties.map((item, idx) => (
                <div
                  key={idx}
                  className="p-8 border border-black/10 dark:border-white/10 bg-white/40 dark:bg-noir-900/40 backdrop-blur-sm hover:border-black/30 dark:hover:border-white/30 transition-all flex flex-col justify-between"
                >
                  <div>
                    <span className="font-mono text-xs text-forest block mb-3">
                      0{idx + 1}
                    </span>
                    <h3 className="font-serif text-xl font-normal text-noir-900 dark:text-offwhite mb-3">
                      {item.title}
                    </h3>
                    <p className="text-xs text-noir-500 dark:text-noir-400 font-sans leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tools & Equipment Section */}
          <div className="mb-24 pt-16 border-t border-black/10 dark:border-white/10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block mb-3">
                  Craft & Instruments
                </span>
                <h2 className="font-serif text-3xl md:text-5xl font-light text-noir-900 dark:text-offwhite">
                  Equipment & <span className="italic font-normal">Artisanship</span>
                </h2>
              </div>
              <p className="text-xs text-noir-500 dark:text-noir-400 font-sans max-w-sm">
                We rely on medium format sensors, legendary German optics, and museum-grade color calibration to ensure every deliverable withstands generations.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {gearList.map((gear, idx) => (
                <div
                  key={idx}
                  className="p-6 border-l border-black/15 dark:border-white/15 space-y-4"
                >
                  <span className="text-[10px] uppercase tracking-[0.25em] font-mono text-forest block">
                    {gear.category}
                  </span>
                  <ul className="space-y-2">
                    {gear.items.map((it, i) => (
                      <li
                        key={i}
                        className="text-xs font-sans text-noir-700 dark:text-noir-300 font-light leading-relaxed"
                      >
                        • {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Selected Honors & Achievements */}
          <div className="pt-16 border-t border-black/10 dark:border-white/10">
            <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block mb-3">
              Recognition
            </span>
            <h2 className="font-serif text-3xl md:text-5xl font-light text-noir-900 dark:text-offwhite mb-12">
              Selected <span className="italic font-normal">Achievements</span>
            </h2>

            <div className="divide-y divide-black/10 dark:divide-white/10">
              {achievements.map((item, idx) => (
                <div
                  key={idx}
                  className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-baseline gap-6">
                    <span className="font-mono text-sm text-forest font-semibold">
                      {item.year}
                    </span>
                    <h3 className="font-serif text-xl sm:text-2xl text-noir-900 dark:text-offwhite font-light">
                      {item.title}
                    </h3>
                  </div>
                  <span className="text-xs uppercase tracking-widest text-noir-400 font-mono">
                    {item.org}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

