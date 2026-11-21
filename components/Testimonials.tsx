"use client";

import React from "react";

interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  rating: number;
  projectCategory: string;
}

export default function Testimonials() {
  const testimonials: Testimonial[] = [
    {
      id: "1",
      quote: "Dokumentasi wisuda angkatan kemarin keren banget, videonya cinematic dan dramatis! Hasil foto juga super jernih dan kami suka konsep typography layout signature-nya.",
      author: "SMK Insan Tazakka Committee",
      role: "Class Committee Head",
      rating: 5,
      projectCategory: "Video Angkatan",
    },
    {
      id: "2",
      quote: "Suka banget sama konsep foto engagement-nya. Timnya ramah, mengarahkan gaya dengan sangat santai, dan tone warnanya elegan banget. Sangat direkomendasikan!",
      author: "Nisa & Fathir",
      role: "Couple Session Client",
      rating: 5,
      projectCategory: "Engagement",
    },
    {
      id: "3",
      quote: "Pekerjaan kreatif yang bener-bener niat. Setiap layout poster digital dan feeds instagram didesain dengan visual luxury yang sangat meningkatkan nilai brand kami.",
      author: "Ira (Telkom University)",
      role: "Campaign Graduate Client",
      rating: 5,
      projectCategory: "Graduation Session",
    },
  ];

  return (
    <section id="testimonials" className="py-24 bg-forest-950/40 border-t border-forest-900/30 relative">
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-xs font-semibold tracking-[0.25em] uppercase text-gold block mb-4">
            Testimonials
          </span>
          <h2 className="font-serif text-4xl md:text-6xl font-bold tracking-tight text-cream-100 mb-6">
            Trusted by Creators & Clients
          </h2>
          <p className="text-sm md:text-base text-cream-100/60 leading-relaxed uppercase tracking-wider">
            Hear from some of the individuals and committees we have collaborated with.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="bg-forest-900/20 hover:bg-forest-900/35 border border-forest-900/60 hover:border-forest-800 rounded-2xl p-8 transition-all duration-500 flex flex-col justify-between hover:-translate-y-1 shadow-lg shadow-black/10 hover:shadow-2xl hover:shadow-black/35 group"
            >
              <div>
                {/* Rating Stars */}
                <div className="flex gap-1 mb-6 text-gold">
                  {[...Array(t.rating)].map((_, idx) => (
                    <svg
                      key={idx}
                      className="w-4 h-4 fill-current"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>

                {/* Quote Icon */}
                <span className="font-serif text-5xl text-gold/20 block -mt-4 mb-2 leading-none group-hover:text-gold/40 transition-colors duration-500">
                  &ldquo;
                </span>

                {/* Testimonial Quote */}
                <p className="text-sm md:text-base font-serif italic text-cream-100/90 leading-relaxed mb-6">
                  {t.quote}
                </p>
              </div>

              {/* Author Info */}
              <div className="pt-6 border-t border-forest-900/40 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-cream-100 group-hover:text-gold transition-colors duration-500">
                    {t.author}
                  </h4>
                  <span className="text-[10px] uppercase tracking-wider text-forest-400">
                    {t.role}
                  </span>
                </div>
                <span className="text-[8px] uppercase tracking-widest text-gold bg-gold/10 border border-gold/20 px-2.5 py-1 rounded-full font-sans">
                  {t.projectCategory}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
