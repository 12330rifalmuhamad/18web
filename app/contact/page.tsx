import React, { Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import BookingForm from "./BookingForm";
import { getSettings } from "@/lib/store";
import { Mail, MapPin, Phone, ArrowUpRight } from "lucide-react";
import InstagramIcon from "@/components/icons/InstagramIcon";

export const revalidate = 0;

export default async function ContactPage() {
  const settings = await getSettings();

  return (
    <div className="min-h-screen flex flex-col bg-offwhite dark:bg-noir-950 text-noir-900 dark:text-offwhite transition-colors duration-500">
      <CustomCursor />
      <Navbar />

      <main className="flex-grow pt-24 sm:pt-28 md:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="max-w-2xl mb-10 md:mb-16">
            <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block mb-3">
              Commissions & Availability
            </span>
            <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-light text-noir-900 dark:text-offwhite leading-tight mb-4">
              Initiate A <br />
              <span className="italic font-normal">Conversation</span>
            </h1>
            <p className="text-xs sm:text-sm text-noir-500 dark:text-noir-300 font-sans leading-relaxed tracking-wide">
              We accept a limited number of commissions each calendar season to preserve our bespoke editorial focus. Please detail your event or campaign below.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Booking Form (Left / Main) */}
            <div className="lg:col-span-7">
              <Suspense fallback={<div className="animate-pulse h-96 bg-neutral-200 dark:bg-neutral-800" />}>
                <BookingForm />
              </Suspense>
            </div>

            {/* Studio Contact Metadata (Right Sidebar) */}
            <div className="lg:col-span-5 lg:pl-8 lg:border-l lg:border-black/10 lg:dark:border-white/10 space-y-12">
              <div>
                <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-forest block mb-3">
                  Studio Headquarters
                </span>
                <h3 className="font-serif text-2xl font-light text-noir-900 dark:text-offwhite mb-2">
                  Karawang Studio & Atelier
                </h3>
                <p className="text-xs sm:text-sm text-noir-600 dark:text-noir-300 font-sans leading-relaxed font-light mb-4">
                  Available for domestic travel throughout Indonesia & international assignments upon advance reservation.
                </p>
                <div className="flex items-center gap-2 text-xs font-mono text-noir-400">
                  <MapPin size={14} />
                  <span>Karawang, West Java, Indonesia</span>
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-forest block mb-3">
                  Direct Concierge
                </span>
                <div className="space-y-3">
                  <a
                    href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between py-2 text-xs uppercase tracking-wider font-mono text-noir-700 dark:text-noir-200 hover:text-forest border-b border-black/5 dark:border-white/5"
                  >
                    <span className="flex items-center gap-2">
                      <Phone size={14} />
                      WhatsApp: {settings.whatsappNumber}
                    </span>
                    <ArrowUpRight size={13} />
                  </a>

                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="flex items-center justify-between py-2 text-xs uppercase tracking-wider font-mono text-noir-700 dark:text-noir-200 hover:text-forest border-b border-black/5 dark:border-white/5"
                  >
                    <span className="flex items-center gap-2">
                      <Mail size={14} />
                      {settings.contactEmail}
                    </span>
                    <ArrowUpRight size={13} />
                  </a>

                  <a
                    href="https://instagram.com/delapanbelas.project"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between py-2 text-xs uppercase tracking-wider font-mono text-noir-700 dark:text-noir-200 hover:text-forest border-b border-black/5 dark:border-white/5"
                  >
                    <span className="flex items-center gap-2">
                      <InstagramIcon size={14} />
                      {settings.instagramHandle}
                    </span>
                    <ArrowUpRight size={13} />
                  </a>
                </div>
              </div>

              {/* Working Hours / Production Schedule */}
              <div className="p-6 border border-black/10 dark:border-white/10 bg-offwhite-alt dark:bg-noir-900">
                <span className="text-[9px] uppercase tracking-[0.25em] font-mono text-noir-400 block mb-2">
                  Operating Hours
                </span>
                <div className="space-y-1 text-xs font-sans text-noir-700 dark:text-noir-300">
                  <p className="flex justify-between">
                    <span>Monday — Friday:</span>
                    <span className="font-mono">09:00 – 18:00 WIB</span>
                  </p>
                  <p className="flex justify-between">
                    <span>Saturday — Sunday:</span>
                    <span className="font-mono">By On-Location Booking</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

