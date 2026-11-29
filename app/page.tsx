import React from "react";
import Navbar from "@/components/Navbar";
import EditorialHero from "@/components/EditorialHero";
import EditorialScatterGrid from "@/components/EditorialScatterGrid";
import SelectedProjects from "@/components/SelectedProjects";
import EditorialPhilosophy from "@/components/EditorialPhilosophy";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import RightClickProtection from "@/components/RightClickProtection";
import { getProjects, getSettings } from "@/lib/store";

export const revalidate = 0;

export default async function HomePage() {
  const [projects, settings] = await Promise.all([
    getProjects(),
    getSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-offwhite dark:bg-noir-950 text-noir-900 dark:text-offwhite selection:bg-forest selection:text-white transition-colors duration-500">
      <CustomCursor />
      <RightClickProtection enabled={settings.rightClickProtection} />
      <Navbar />

      <main className="flex-grow">
        {/* Full-screen / immersive Hero Photography */}
        <EditorialHero
          headline={settings.heroHeadline}
          subtitle={settings.heroSubtitle}
          ctaText={settings.heroCtaText}
          slides={settings.heroSlides}
          autoplayInterval={settings.heroAutoplayInterval}
        />

        {/* The Signature Scattered Fine-Art Editorial Grid (Reference Design) */}
        <EditorialScatterGrid
          items={settings.scatterItems}
          headline={settings.scatterHeadline}
          subtitle={settings.scatterSubtitle}
        />

        {/* Selected Projects / Case Studies */}
        <SelectedProjects projects={projects} />

        {/* Editorial Philosophy Quote */}
        <EditorialPhilosophy />
      </main>

      <Footer />
    </div>
  );
}
