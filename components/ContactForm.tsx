"use client";

import React, { useState } from "react";

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    service: "Graduation",
    date: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    
    const messageText = 
      `Halo Delapanbelas.pro! Saya ingin mengajukan pertanyaan / booking:\n\n` +
      `- Nama: ${formData.name}\n` +
      `- Kontak (Email/WA): ${formData.contact}\n` +
      `- Kategori Layanan: ${formData.service}\n` +
      `- Tanggal Acara: ${formData.date || "Belum ditentukan"}\n` +
      `- Rincian Sesi / Ide: ${formData.message}`;

    const whatsappUrl = `https://wa.me/+6283806123055?text=${encodeURIComponent(messageText)}`;

    setTimeout(() => {
      setStatus("success");
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      setFormData({
        name: "",
        contact: "",
        service: "Graduation",
        date: "",
        message: "",
      });
    }, 1200);
  };

  return (
    <section id="contact" className="py-24 bg-forest-950 border-t border-forest-900/30">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          {/* Contact Information & Metadata */}
          <div className="flex flex-col justify-between">
            <div>
              <span className="text-xs font-semibold tracking-widest uppercase text-gold block mb-4">
                Get In Touch
              </span>
              <h2 className="font-serif text-4xl md:text-5xl font-bold tracking-tight text-cream-100 mb-6 leading-tight">
                Let&rsquo;s collaborate on your next visual project.
              </h2>
              <p className="text-sm md:text-base text-cream-100/70 leading-relaxed mb-12 max-w-lg">
                Ready to book your session or coordinate an upcoming event? Fill out the form or reach out through our social media. Our team will review your inquiry and get back to you within 24 hours.
              </p>

              {/* Office Details */}
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-forest-900 border border-forest-800 rounded-xl text-gold">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-forest-300 block">Location</span>
                    <span className="text-sm font-semibold text-cream-100">Cikampek, Karawang 41373, Indonesia</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="p-3 bg-forest-900 border border-forest-800 rounded-xl text-gold">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-forest-300 block">Email Inquiries</span>
                    <a href="mailto:hello@delapanbelas.pro" className="text-sm font-semibold text-cream-100 hover:text-gold transition-colors duration-300">
                      hello@delapanbelas.pro
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="p-3 bg-forest-900 border border-forest-800 rounded-xl text-gold">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-forest-300 block">Linktree & Info</span>
                    <a href="https://linktr.ee/delapanbelas.project" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-cream-100 hover:text-gold transition-colors duration-300">
                      linktr.ee/delapanbelas.project
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Social Network */}
            <div className="pt-8 border-t border-forest-900/50 mt-12">
              <span className="text-[10px] uppercase tracking-widest text-forest-300 block mb-3">Connect on Instagram</span>
              <a
                href="https://instagram.com/delapanbelas.pro"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-cream-100 hover:text-gold font-bold tracking-widest uppercase transition-colors duration-300"
              >
                @delapanbelas.pro
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-forest-900/40 backdrop-blur-sm border border-forest-800/80 rounded-2xl p-8 md:p-10 shadow-xl shadow-black/20">
            {status === "success" ? (
              <div className="h-full flex flex-col justify-center items-center text-center py-12 animate-fade-in">
                <div className="w-16 h-16 bg-gold/25 border border-gold text-gold rounded-full flex items-center justify-center mb-6">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="font-serif text-2xl font-bold text-cream-100 mb-3">Inquiry Submitted!</h3>
                <p className="text-sm text-cream-100/70 leading-relaxed max-w-sm">
                  Thank you for reaching out to Delapanbelas.project. We have received your request and will contact you shortly!
                </p>
                <button
                  onClick={() => setStatus("idle")}
                  className="mt-8 px-6 py-2.5 bg-forest-800 hover:bg-forest-700 text-cream-100 rounded-full text-xs font-semibold tracking-widest uppercase transition-all duration-300"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-forest-300 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="e.g. John Doe"
                    className="w-full bg-forest-950/80 border border-forest-800 rounded-xl px-4 py-3 text-cream-100 placeholder-forest-700 focus:outline-none focus:border-gold transition-colors duration-300 text-sm font-sans"
                  />
                </div>

                <div>
                  <label htmlFor="contact" className="block text-xs font-bold uppercase tracking-wider text-forest-300 mb-2">
                    Email / WhatsApp
                  </label>
                  <input
                    type="text"
                    id="contact"
                    name="contact"
                    value={formData.contact}
                    onChange={handleChange}
                    required
                    placeholder="e.g. email@example.com or +62 8..."
                    className="w-full bg-forest-950/80 border border-forest-800 rounded-xl px-4 py-3 text-cream-100 placeholder-forest-700 focus:outline-none focus:border-gold transition-colors duration-300 text-sm font-sans"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="service" className="block text-xs font-bold uppercase tracking-wider text-forest-300 mb-2">
                      Service Category
                    </label>
                    <select
                      id="service"
                      name="service"
                      value={formData.service}
                      onChange={handleChange}
                      className="w-full bg-forest-950/80 border border-forest-800 rounded-xl px-4 py-3 text-cream-100 focus:outline-none focus:border-gold transition-colors duration-300 text-sm font-sans appearance-none cursor-pointer"
                    >
                      <option value="Graduation">Graduation Session</option>
                      <option value="Event">Event Documentation</option>
                      <option value="Engagement">Engagement Photoshoot</option>
                      <option value="Video Angkatan">Video Angkatan / Aftermovie</option>
                      <option value="Custom">Custom Creative Campaign</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="date" className="block text-xs font-bold uppercase tracking-wider text-forest-300 mb-2">
                      Event Date (Optional)
                    </label>
                    <input
                      type="date"
                      id="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      className="w-full bg-forest-950/80 border border-forest-800 rounded-xl px-4 py-3 text-cream-100 focus:outline-none focus:border-gold transition-colors duration-300 text-sm font-sans cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="block text-xs font-bold uppercase tracking-wider text-forest-300 mb-2">
                    Session details or questions
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    required
                    placeholder="Describe your session, location, or ideas..."
                    className="w-full bg-forest-950/80 border border-forest-800 rounded-xl px-4 py-3 text-cream-100 placeholder-forest-700 focus:outline-none focus:border-gold transition-colors duration-300 text-sm font-sans resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="w-full py-4 bg-gold hover:bg-gold-hover disabled:bg-gold/40 text-forest-950 font-bold tracking-widest uppercase rounded-full transition-colors duration-300 flex items-center justify-center gap-2 text-xs"
                >
                  {status === "submitting" ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-forest-950" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Sending Inquiries...
                    </>
                  ) : (
                    "Submit Inquiry"
                  )}
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
