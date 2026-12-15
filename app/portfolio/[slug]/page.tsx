import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Calendar, MapPin, Tag, User } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import ProjectGalleryViewer from "./ProjectGalleryViewer";
import { getProjectBySlug, getProjects } from "@/lib/store";

export const revalidate = 0;

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const allProjects = await getProjects();
  const currentIndex = allProjects.findIndex((p) => p.slug === project.slug || p.id === project.id);
  const prevProject = currentIndex > 0 ? allProjects[currentIndex - 1] : allProjects[allProjects.length - 1];
  const nextProject = currentIndex < allProjects.length - 1 ? allProjects[currentIndex + 1] : allProjects[0];

  return (
    <div className="min-h-screen flex flex-col bg-offwhite dark:bg-noir-950 text-noir-900 dark:text-offwhite transition-colors duration-500">
      <CustomCursor />
      <Navbar />

      <main className="flex-grow pt-24 sm:pt-28 pb-16 sm:pb-24">
        {/* Top Back Navigation Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 mb-5 sm:mb-8">
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-noir-500 hover:text-forest dark:hover:text-emerald-400 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Portfolio</span>
          </Link>
        </div>

        {/* Large Cover Photograph - Full Width Editorial Hero */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 mb-10 sm:mb-16">
          <div className="relative aspect-[4/3] sm:aspect-[16/9] md:aspect-[21/9] w-full overflow-hidden shadow-2xl bg-neutral-900">
            <Image
              src={project.coverImage}
              alt={project.title}
              fill
              priority
              quality={95}
              sizes="(max-width: 768px) 700px, 100vw"
              className="object-cover object-center filter brightness-[0.94]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

            {/* Bottom Overlay Title on Cover */}
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-8 sm:left-8 sm:right-8 text-white max-w-4xl">
              <span className="font-mono text-[9px] sm:text-[10px] md:text-xs uppercase tracking-[0.22em] sm:tracking-[0.3em] text-white/80 block mb-1.5 sm:mb-2">
                {project.category} — {project.location}
              </span>
              <h1 className="font-serif text-2xl sm:text-5xl md:text-6xl lg:text-7xl font-normal leading-tight">
                {project.title}
              </h1>
            </div>
          </div>
        </div>

        {/* Project Metadata & Brief Story Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 mb-14 sm:mb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 border-b border-black/10 dark:border-white/10 pb-10 md:pb-16">
            {/* Story & Description (Minimal text, lets photos speak) */}
            <div className="lg:col-span-8">
              <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-forest dark:text-emerald-400 block mb-3 font-medium">
                Project Narrative
              </span>
              <h2 className="font-serif text-2xl md:text-3xl text-noir-900 dark:text-offwhite font-light italic mb-6">
                &ldquo;{project.subtitle}&rdquo;
              </h2>
              <p className="text-sm md:text-base text-noir-600 dark:text-noir-300 font-sans font-light leading-relaxed max-w-2xl mb-6">
                {project.description}
              </p>
              {project.story && (
                <p className="text-sm md:text-base text-noir-500 dark:text-noir-400 font-sans font-light leading-relaxed max-w-2xl">
                  {project.story}
                </p>
              )}
            </div>

            {/* Metadata Sidebar */}
            <div className="lg:col-span-4 lg:border-l lg:border-black/10 lg:dark:border-white/10 lg:pl-10 space-y-6">
              <div>
                <span className="text-[9px] uppercase tracking-[0.25em] font-mono text-noir-400 block mb-1">
                  Category
                </span>
                <span className="text-sm font-sans text-forest dark:text-emerald-400 font-medium">
                  {project.category}
                </span>
              </div>

              <div>
                <span className="text-[9px] uppercase tracking-[0.25em] font-mono text-noir-400 block mb-1">
                  Date & Timeline
                </span>
                <span className="text-sm font-sans text-noir-900 dark:text-offwhite font-medium">
                  {project.date}
                </span>
              </div>

              <div>
                <span className="text-[9px] uppercase tracking-[0.25em] font-mono text-noir-400 block mb-1">
                  Location
                </span>
                <span className="text-sm font-sans text-noir-900 dark:text-offwhite font-medium">
                  {project.location}
                </span>
              </div>

              {project.client && (
                <div>
                  <span className="text-[9px] uppercase tracking-[0.25em] font-mono text-noir-400 block mb-1">
                    Client / Publication
                  </span>
                  <span className="text-sm font-sans text-noir-900 dark:text-offwhite font-medium">
                    {project.client}
                  </span>
                </div>
              )}

              {project.tags && project.tags.length > 0 && (
                <div className="pt-2">
                  <span className="text-[9px] uppercase tracking-[0.25em] font-mono text-noir-400 block mb-2">
                    Tags
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-1 bg-black/5 dark:bg-white/5 rounded-full text-[10px] font-mono uppercase tracking-wider text-noir-500 dark:text-noir-400"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4">
                <Link
                  href={`/contact?service=${encodeURIComponent(project.category)}`}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs uppercase tracking-[0.25em] font-medium hover:bg-forest hover:text-white transition-colors"
                >
                  <span>Inquire Similar Session</span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width Photography Presentation: Mixed Diptychs, Triptychs, and Interactive Gallery Slider */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 mb-16 sm:mb-24">
          <ProjectGalleryViewer
            coverImage={project.coverImage}
            title={project.title}
            images={project.images}
          />
        </div>

        {/* Prev / Next Project Navigation */}
        <div className="max-w-7xl mx-auto px-6 md:px-12 pt-16 border-t border-black/10 dark:border-white/10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Previous Project */}
            <Link
              href={`/portfolio/${prevProject.slug}`}
              className="group p-8 border border-black/10 dark:border-white/10 hover:border-black/30 dark:hover:border-white/30 transition-all flex flex-col justify-between"
            >
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] font-mono text-noir-400 mb-4">
                <ArrowLeft size={13} className="group-hover:-translate-x-1 transition-transform" />
                <span>Previous Project</span>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] font-mono text-forest block mb-1">
                  {prevProject.category}
                </span>
                <h4 className="font-serif text-2xl md:text-3xl font-light text-noir-900 dark:text-offwhite group-hover:text-forest transition-colors">
                  {prevProject.title}
                </h4>
              </div>
            </Link>

            {/* Next Project */}
            <Link
              href={`/portfolio/${nextProject.slug}`}
              className="group p-8 border border-black/10 dark:border-white/10 hover:border-black/30 dark:hover:border-white/30 transition-all flex flex-col justify-between text-right md:items-end"
            >
              <div className="flex items-center justify-end gap-2 text-[10px] uppercase tracking-[0.25em] font-mono text-noir-400 mb-4">
                <span>Next Project</span>
                <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] font-mono text-forest block mb-1">
                  {nextProject.category}
                </span>
                <h4 className="font-serif text-2xl md:text-3xl font-light text-noir-900 dark:text-offwhite group-hover:text-forest transition-colors">
                  {nextProject.title}
                </h4>
              </div>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

