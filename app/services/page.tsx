import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import { getServices } from "@/lib/store";

export const revalidate = 0;

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <div className="min-h-screen flex flex-col bg-offwhite dark:bg-noir-950 text-noir-900 dark:text-offwhite transition-colors duration-500">
      <CustomCursor />
      <Navbar />

      <main className="flex-grow pt-24 sm:pt-28 md:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="max-w-3xl mb-10 md:mb-16">
            <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-forest dark:text-emerald-400 block mb-3 font-medium">
              Offerings & Commissions
            </span>
            <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-light text-noir-900 dark:text-offwhite leading-tight mb-4">
              Bespoke Photography <br />
              <span className="italic font-normal">Services</span>
            </h1>
            <p className="text-xs sm:text-sm text-noir-500 dark:text-noir-300 font-sans max-w-xl leading-relaxed tracking-wide">
              Every package is tailored to preserve your legacy with uncompromising optical fidelity, artistic direction, and hand-graded color tones.
            </p>
          </div>

          {/* Visual Cards Grid for Services */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-16 md:mb-24">
            {services.map((service, idx) => (
              <div
                key={service.id}
                className="group flex flex-col border border-black/10 dark:border-white/10 hover:border-forest/40 dark:hover:border-forest/60 bg-white/60 dark:bg-noir-900/60 backdrop-blur-sm overflow-hidden transition-all duration-300"
              >
                {/* Representative Image */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-900">
                  <Image
                    src={service.image}
                    alt={service.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 px-3 py-1 bg-forest-dark/90 text-emerald-200 border border-forest/30 backdrop-blur-sm text-[9px] font-mono uppercase tracking-widest">
                    0{idx + 1} / {service.categoryRef}
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 sm:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="mb-2">
                      <h3 className="font-serif text-2xl text-noir-900 dark:text-offwhite font-normal group-hover:text-forest dark:group-hover:text-emerald-400 transition-colors">
                        {service.name}
                      </h3>
                    </div>

                    <p className="text-[11px] uppercase tracking-wider font-mono text-noir-400 mb-4">
                      {service.tagline}
                    </p>

                    <p className="text-xs text-noir-600 dark:text-noir-300 font-sans font-light leading-relaxed mb-6">
                      {service.description}
                    </p>

                    {/* Deliverables checklist */}
                    <div className="space-y-2 mb-8 border-t border-black/5 dark:border-white/5 pt-4">
                      <span className="text-[9px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                        Deliverables Include
                      </span>
                      {service.deliverables.map((item, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-noir-600 dark:text-noir-300 font-light">
                          <Check size={13} className="text-forest dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Inquiry Button */}
                  <div className="space-y-2.5">
                    <span className="block text-center text-[10px] font-mono uppercase tracking-[0.2em] text-noir-400">
                      Custom Quotation Available
                    </span>
                    <Link
                      href={`/contact?service=${encodeURIComponent(service.name)}`}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 border border-forest/30 dark:border-forest/40 text-noir-900 dark:text-offwhite text-xs uppercase tracking-[0.2em] font-medium hover:bg-forest hover:text-white hover:border-forest dark:hover:bg-forest dark:hover:text-white transition-all duration-300"
                    >
                      <span>Contact Us</span>
                      <ArrowUpRight size={13} className="text-forest dark:text-emerald-400" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Custom Commission Banner */}
          <div className="p-6 sm:p-10 md:p-16 border border-forest/20 dark:border-forest/30 bg-gradient-to-b from-forest/[0.04] to-offwhite-alt dark:from-forest-surface/40 dark:to-noir-900 text-center max-w-4xl mx-auto shadow-sm">
            <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-forest dark:text-emerald-400 block mb-3 font-medium">
              Bespoke Inquiries
            </span>
            <h2 className="font-serif text-3xl md:text-4xl font-light text-noir-900 dark:text-offwhite mb-4">
              Need a Custom Production or Destination Shoot?
            </h2>
            <p className="text-xs sm:text-sm text-noir-500 dark:text-noir-300 font-sans max-w-lg mx-auto leading-relaxed mb-8">
              We travel worldwide for destination weddings, multi-day documentary assignments, and brand campaigns. Contact our concierge to discuss travel logistics and bespoke production schedules.
            </p>
            <Link
              href="/contact?service=Custom%20Commission"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-forest text-white text-xs uppercase tracking-[0.25em] font-medium hover:bg-forest-light transition-colors shadow-md shadow-forest/20"
            >
              <span>Contact Us</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

