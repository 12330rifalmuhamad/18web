"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, CheckCircle2, MessageSquare, Send, Sparkles } from "lucide-react";

export default function BookingForm() {
  const searchParams = useSearchParams();
  const preselectedService = searchParams.get("service") || "";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    whatsapp: "",
    service: "Wedding Photography",
    eventDate: "",
    eventLocation: "",
    budget: "$1,500 - $3,000",
    message: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [createdId, setCreatedId] = useState("");

  useEffect(() => {
    if (preselectedService) {
      setFormData((prev) => ({ ...prev, service: preselectedService }));
    }
  }, [preselectedService]);

  const serviceOptions = [
    "Wedding Photography",
    "Prewedding Session",
    "Graduation Photography",
    "Event Documentation",
    "Portrait Photography",
    "Commercial & Editorial",
    "Product Photography",
    "Custom Commission",
  ];

  const budgetOptions = [
    "Under $1,000",
    "$1,000 - $2,500",
    "$2,500 - $5,000",
    "$5,000 - $10,000",
    "$10,000+",
  ];

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = "Full name is required";
    if (!formData.email.trim() || !formData.email.includes("@")) {
      newErrors.email = "Valid email address is required";
    }
    if (!formData.whatsapp.trim()) {
      newErrors.whatsapp = "Phone / WhatsApp number is required";
    }
    if (!formData.message.trim() || formData.message.length < 5) {
      newErrors.message = "Please share a brief note about your project vision (min 5 characters)";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setCreatedId(data.data.id);
        setSubmitted(true);
      } else {
        alert(data.error || "Failed to submit inquiry. Please try again.");
      }
    } catch (err) {
      console.error(err);
      alert("Submission error. Please try again or reach us via WhatsApp directly.");
    } finally {
      setSubmitting(false);
    }
  };

  // WhatsApp Direct Integration generator
  const openWhatsAppDirect = () => {
    const text =
      `Halo RC Studio / Delapan Belas! Saya ingin booking / konsultasi:\n\n` +
      `• Nama: ${formData.name || "[Nama]"}\n` +
      `• Layanan: ${formData.service}\n` +
      `• Tanggal: ${formData.eventDate || "TBD"}\n` +
      `• Lokasi: ${formData.eventLocation || "TBD"}\n` +
      `• Estimasi Budget: ${formData.budget}\n` +
      `• Catatan: ${formData.message || "Mohon informasi ketersediaan jadwal."}`;

    const url = `https://wa.me/+6283806123055?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  if (submitted) {
    return (
      <div className="p-8 sm:p-12 border border-black/10 dark:border-white/10 bg-white dark:bg-noir-900 text-center space-y-6 shadow-2xl animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-forest/10 text-forest mx-auto flex items-center justify-center">
          <CheckCircle2 size={32} />
        </div>
        <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block">
          Inquiry Logged • Ref #{createdId}
        </span>
        <h3 className="font-serif text-3xl sm:text-4xl font-light text-noir-900 dark:text-offwhite">
          Thank you, <span className="italic font-normal">{formData.name}</span>.
        </h3>
        <p className="text-xs sm:text-sm text-noir-600 dark:text-noir-300 font-sans max-w-md mx-auto leading-relaxed">
          Your inquiry has been stored in our studio calendar. Our director will review your dates and respond within 24 business hours.
        </p>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={openWhatsAppDirect}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-forest text-white text-xs uppercase tracking-[0.2em] font-medium hover:bg-forest-light transition-colors"
          >
            <MessageSquare size={14} />
            <span>Chat Instantly on WhatsApp</span>
          </button>
          <button
            onClick={() => {
              setSubmitted(false);
              setFormData({
                name: "",
                email: "",
                whatsapp: "",
                service: "Wedding Photography",
                eventDate: "",
                eventLocation: "",
                budget: "$1,500 - $3,000",
                message: "",
              });
            }}
            className="w-full sm:w-auto px-6 py-3 border border-black/15 dark:border-white/15 text-xs uppercase tracking-[0.2em] font-medium text-noir-500 hover:text-noir-900 dark:hover:text-white transition-colors"
          >
            Submit Another Inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Name & Email Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="text-[10px] uppercase tracking-[0.25em] font-mono text-noir-400 block mb-2">
            Full Name *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Elena Rostova"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-4 py-3 text-xs font-sans tracking-wide text-noir-900 dark:text-offwhite placeholder:text-noir-400 focus:outline-none focus:border-forest"
          />
          {errors.name && <p className="text-[11px] text-red-500 mt-1">{errors.name}</p>}
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-[0.25em] font-mono text-noir-400 block mb-2">
            Email Address *
          </label>
          <input
            type="email"
            required
            placeholder="e.g. elena@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-4 py-3 text-xs font-sans tracking-wide text-noir-900 dark:text-offwhite placeholder:text-noir-400 focus:outline-none focus:border-forest"
          />
          {errors.email && <p className="text-[11px] text-red-500 mt-1">{errors.email}</p>}
        </div>
      </div>

      {/* WhatsApp & Service Type */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="text-[10px] uppercase tracking-[0.25em] font-mono text-noir-400 block mb-2">
            WhatsApp / Phone Number *
          </label>
          <input
            type="tel"
            required
            placeholder="+62 812 3456 7890"
            value={formData.whatsapp}
            onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
            className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-4 py-3 text-xs font-sans tracking-wide text-noir-900 dark:text-offwhite placeholder:text-noir-400 focus:outline-none focus:border-forest"
          />
          {errors.whatsapp && <p className="text-[11px] text-red-500 mt-1">{errors.whatsapp}</p>}
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-[0.25em] font-mono text-noir-400 block mb-2">
            Photography Service *
          </label>
          <select
            value={formData.service}
            onChange={(e) => setFormData({ ...formData, service: e.target.value })}
            className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-4 py-3 text-xs font-sans tracking-wide text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
          >
            {serviceOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Event Date & Location */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="text-[10px] uppercase tracking-[0.25em] font-mono text-noir-400 block mb-2">
            Estimated Date / Season
          </label>
          <input
            type="text"
            placeholder="e.g. October 2025 or Exact Date"
            value={formData.eventDate}
            onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
            className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-4 py-3 text-xs font-sans tracking-wide text-noir-900 dark:text-offwhite placeholder:text-noir-400 focus:outline-none focus:border-forest"
          />
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-[0.25em] font-mono text-noir-400 block mb-2">
            Event Location / Destination
          </label>
          <input
            type="text"
            placeholder="e.g. Bali, Jakarta, Paris, or Studio"
            value={formData.eventLocation}
            onChange={(e) => setFormData({ ...formData, eventLocation: e.target.value })}
            className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-4 py-3 text-xs font-sans tracking-wide text-noir-900 dark:text-offwhite placeholder:text-noir-400 focus:outline-none focus:border-forest"
          />
        </div>
      </div>

      {/* Budget Range */}
      <div>
        <label className="text-[10px] uppercase tracking-[0.25em] font-mono text-noir-400 block mb-2">
          Estimated Budget Range
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {budgetOptions.map((b) => (
            <button
              type="button"
              key={b}
              onClick={() => setFormData({ ...formData, budget: b })}
              className={`py-2 px-3 text-[10px] uppercase tracking-wider font-mono border transition-all ${
                formData.budget === b
                  ? "bg-noir-900 text-white dark:bg-white dark:text-noir-900 border-transparent shadow-sm"
                  : "border-black/10 dark:border-white/10 text-noir-500 hover:border-black/30"
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* Additional Message */}
      <div>
        <label className="text-[10px] uppercase tracking-[0.25em] font-mono text-noir-400 block mb-2">
          Project Vision & Notes *
        </label>
        <textarea
          rows={4}
          required
          placeholder="Tell us about your story, creative references, ceremony schedule, or special details..."
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-4 py-3 text-xs font-sans tracking-wide text-noir-900 dark:text-offwhite placeholder:text-noir-400 focus:outline-none focus:border-forest"
        />
        {errors.message && <p className="text-[11px] text-red-500 mt-1">{errors.message}</p>}
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 inline-flex items-center justify-center gap-2 py-4 px-8 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs uppercase tracking-[0.25em] font-medium hover:bg-forest hover:text-white transition-all shadow-xl disabled:opacity-50"
        >
          {submitting ? (
            <span>Sending Inquiry...</span>
          ) : (
            <>
              <span>Submit Formal Booking Request</span>
              <Send size={14} />
            </>
          )}
        </button>

        <button
          type="button"
          onClick={openWhatsAppDirect}
          className="inline-flex items-center justify-center gap-2 py-4 px-6 border border-forest text-forest hover:bg-forest hover:text-white text-xs uppercase tracking-[0.2em] font-medium transition-all"
        >
          <MessageSquare size={14} />
          <span>Quick WhatsApp</span>
        </button>
      </div>
    </form>
  );
}

