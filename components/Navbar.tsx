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
  const pathname = usePathname();

  useEffect(() => {
    // Check initial dark mode preference
    if (typeof window !== "undefined") {
      const isDarkMode = document.documentElement.classList.contains("dark");
      setIsDark(isDarkMode);
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleTheme = () => {
    if (typeof document !== "undefined") {
      const isCurrentlyDark = document.documentElement.classList.contains("dark");
      if (isCurrentlyDark) {
        document.documentElement.classList.remove("dark");
        setIsDark(false);
      } else {
        document.documentElement.classList.add("dark");
        setIsDark(true);
      }
    }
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
          ? "bg-offwhite/90 dark:bg-noir-950/90 backdrop-blur-md border-b border-black/5 dark:border-white/5 py-4"
          : "bg-transparent py-7"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        {/* Official Delapan Belas Logo - Top Left */}
        <Link href="/" className="group flex items-center">
          <DelapanBelasLogo size="sm" />
        </Link>

        {/* Top Right Navigation Menu */}
        <div className="hidden md:flex items-center space-x-9">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`text-xs uppercase tracking-[0.2em] font-medium transition-colors duration-300 ${
                isActive(link.href)
                  ? "text-noir-900 dark:text-offwhite border-b border-noir-900 dark:border-offwhite pb-1"
                  : "text-noir-400 hover:text-noir-900 dark:hover:text-offwhite"
              }`}
            >
              {link.name}
            </Link>
          ))}

          {/* Instagram link icon */}
          <a
            href="https://instagram.com/delapanbelas.project"
            target="_blank"
            rel="noopener noreferrer"
            className="text-noir-400 hover:text-noir-900 dark:hover:text-offwhite transition-colors duration-300"
            aria-label="Instagram"
          >
            <InstagramIcon size={17} />
          </a>

          {/* Theme Switcher Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-noir-400 hover:text-noir-900 dark:hover:text-offwhite transition-colors duration-300"
            title={isDark ? "Switch to Editorial Off-White" : "Switch to Cinematic Noir"}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={17} strokeWidth={1.75} /> : <Moon size={17} strokeWidth={1.75} />}
          </button>

          {/* Booking CTA Button */}
          <Link
            href="/contact"
            className="group flex items-center gap-1.5 px-5 py-2 rounded-full border border-noir-900/20 dark:border-white/20 text-noir-900 dark:text-offwhite text-[11px] uppercase tracking-[0.2em] font-medium hover:bg-noir-900 hover:text-offwhite dark:hover:bg-offwhite dark:hover:text-noir-900 transition-all duration-300"
          >
            <span>Inquire</span>
            <ArrowUpRight size={13} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        {/* Mobile controls */}
        <div className="flex md:hidden items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 text-noir-400 hover:text-noir-900 dark:hover:text-offwhite"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-noir-900 dark:text-offwhite"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-[70px] bg-offwhite dark:bg-noir-950 border-b border-black/10 dark:border-white/10 px-6 py-8 flex flex-col space-y-6 shadow-2xl animate-fade-in">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-base uppercase tracking-[0.25em] font-serif text-noir-900 dark:text-offwhite flex items-center justify-between"
            >
              <span>{link.name}</span>
              <ArrowUpRight size={16} className="text-noir-400" />
            </Link>
          ))}
          <div className="pt-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between">
            <a
              href="https://instagram.com/delapanbelas.project"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-xs uppercase tracking-widest text-noir-400"
            >
              <InstagramIcon size={16} />
              <span>@delapanbelas.project</span>
            </a>
            <Link
              href="/admin/login"
              className="text-[10px] uppercase tracking-widest text-noir-400 hover:text-noir-900 dark:hover:text-white"
            >
              Admin
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
