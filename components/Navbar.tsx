"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, Moon, Menu, X, ArrowUpRight } from "lucide-react";
import InstagramIcon from "./icons/InstagramIcon";
import DelapanBelasLogo from "./DelapanBelasLogo";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  const isHome = pathname === "/";
  const isHeroTransparent = !isScrolled && isHome;

  useEffect(() => {
    setMounted(true);
    const isDarkMode = document.documentElement.classList.contains("dark");
    setIsDark(isDarkMode);

    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 25);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const toggleTheme = () => {
    const isCurrentlyDark = document.documentElement.classList.contains("dark");
    const nextTheme = isCurrentlyDark ? "light" : "dark";
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    try {
      localStorage.setItem("delapanbelas-theme", nextTheme);
    } catch {}
    setIsDark(nextTheme === "dark");
  };

  const navLinks = [
    { name: "Work", href: "/portfolio" },
    { name: "About", href: "/about" },
    { name: "Services", href: "/services" },
    { name: "Contact", href: "/contact" },
  ];

  const isActive = (href: string) => {
    if (href === "/portfolio") return pathname === "/portfolio" || pathname.startsWith("/portfolio/");
    return pathname === href;
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
        isScrolled
          ? "bg-offwhite/95 dark:bg-noir-950/95 backdrop-blur-md border-b border-black/10 dark:border-white/10 py-3.5 md:py-4 shadow-sm"
          : isHome
          ? "bg-gradient-to-b from-black/70 via-black/30 to-transparent py-4 md:py-7"
          : "bg-offwhite/90 dark:bg-noir-950/90 backdrop-blur-sm border-b border-black/5 dark:border-white/5 py-4 md:py-6"
      }`}
    >
      {/* Luxury Dark Green Accent Line at Top Edge */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-forest to-transparent opacity-75" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 flex items-center justify-between">
        {/* Official Delapan Belas Logo - Top Left */}
        <Link href="/" className="group flex items-center">
          <DelapanBelasLogo size="sm" forceLight={isHeroTransparent} />
        </Link>

        {/* Top Right Navigation Menu */}
        <div className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => {
            const active = isActive(link.href);

            if (isHeroTransparent) {
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-xs uppercase tracking-[0.2em] font-medium transition-colors duration-300 ${
                    active
                      ? "text-white border-b border-emerald-400 pb-1 font-semibold"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  {link.name}
                </Link>
              );
            }

            return (
              <Link
                key={link.name}
                href={link.href}
                className={`text-xs uppercase tracking-[0.2em] font-medium transition-colors duration-300 ${
                  active
                    ? "text-forest dark:text-emerald-400 border-b border-forest dark:border-emerald-400 pb-1 font-semibold"
                    : "text-noir-600 dark:text-noir-400 hover:text-forest dark:hover:text-emerald-400"
                }`}
              >
                {link.name}
              </Link>
            );
          })}

          {/* Instagram link icon */}
          <a
            href="https://instagram.com/delapanbelas.project"
            target="_blank"
            rel="noopener noreferrer"
            className={`transition-colors duration-300 ${
              isHeroTransparent
                ? "text-white/80 hover:text-white"
                : "text-noir-600 dark:text-noir-400 hover:text-forest dark:hover:text-emerald-400"
            }`}
            aria-label="Instagram"
          >
            <InstagramIcon size={17} />
          </a>

          {/* Theme Switcher Toggle */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-full transition-all duration-300 flex items-center justify-center ${
              isHeroTransparent
                ? "bg-white/10 hover:bg-white/20 text-white border border-white/20"
                : "bg-black/5 hover:bg-forest/10 dark:bg-white/10 dark:hover:bg-forest/20 text-noir-800 dark:text-offwhite border border-black/10 dark:border-white/10 hover:border-forest/30"
            }`}
            title={mounted ? (isDark ? "Switch to Editorial Light Mode" : "Switch to Cinematic Dark Mode") : "Toggle theme"}
            aria-label="Toggle theme"
          >
            {mounted && isDark ? (
              <Sun size={15} strokeWidth={2} className="text-amber-400" />
            ) : (
              <Moon size={15} strokeWidth={2} className={isHeroTransparent ? "text-white" : "text-noir-800"} />
            )}
          </button>

          {/* Booking CTA Button */}
          <Link
            href="/contact"
            className={`group flex items-center gap-1.5 px-5 py-2 rounded-full text-[11px] uppercase tracking-[0.2em] font-medium transition-all duration-300 ${
              isHeroTransparent
                ? "border border-white/40 text-white hover:bg-forest hover:border-forest hover:text-white backdrop-blur-sm shadow-sm"
                : "border border-forest/30 dark:border-forest/50 text-noir-900 dark:text-offwhite hover:bg-forest hover:text-white dark:hover:bg-forest dark:hover:text-white hover:border-forest shadow-sm"
            }`}
          >
            <span>Inquire</span>
            <ArrowUpRight size={13} className="text-forest group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        {/* Mobile controls */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-full transition-colors ${
              isHeroTransparent
                ? "text-white bg-white/10"
                : "text-noir-800 dark:text-offwhite bg-black/5 dark:bg-white/10"
            }`}
            aria-label="Toggle theme"
          >
            {mounted && isDark ? (
              <Sun size={17} className="text-amber-400" />
            ) : (
              <Moon size={17} />
            )}
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`p-2 ${isHeroTransparent ? "text-white" : "text-noir-900 dark:text-offwhite"}`}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <>
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            className="md:hidden fixed inset-0 top-0 bg-black/50 backdrop-blur-xs -z-10"
          />
          <div className="md:hidden absolute top-full inset-x-0 bg-offwhite dark:bg-noir-950 border-b border-black/10 dark:border-white/10 px-5 py-6 flex flex-col space-y-4 shadow-2xl">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`text-base uppercase tracking-[0.22em] font-serif py-1.5 flex items-center justify-between border-b border-black/5 dark:border-white/5 transition-colors ${
                    active ? "text-forest dark:text-emerald-400 font-semibold" : "text-noir-900 dark:text-offwhite"
                  }`}
                >
                  <span>{link.name}</span>
                  <ArrowUpRight size={16} className={active ? "text-forest dark:text-emerald-400" : "text-noir-400"} />
                </Link>
              );
            })}

            <Link
              href="/contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-forest text-white text-xs uppercase tracking-[0.22em] font-medium rounded-sm"
            >
              <span>Inquire Date</span>
              <ArrowUpRight size={14} />
            </Link>

            <div className="pt-2 flex items-center justify-between">
              <a
                href="https://instagram.com/delapanbelas.project"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs uppercase tracking-widest text-noir-500 dark:text-noir-400"
              >
                <InstagramIcon size={16} />
                <span>@delapanbelas.project</span>
              </a>
              <Link
                href="/admin/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-[10px] uppercase tracking-widest text-noir-500 dark:text-noir-400 hover:text-noir-900 dark:hover:text-white"
              >
                Admin
              </Link>
            </div>
          </div>
        </>
      )}
    </nav>
  );
}
