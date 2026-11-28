"use client";

import React, { useEffect, useState } from "react";

export default function CustomCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [trailing, setTrailing] = useState({ x: -100, y: -100 });
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Only on non-touch devices
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const onMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      setIsVisible(true);
    };

    const onMouseEnterInteractive = () => setIsHovered(true);
    const onMouseLeaveInteractive = () => setIsHovered(false);

    window.addEventListener("mousemove", onMouseMove);

    const checkInteractives = () => {
      const interactives = document.querySelectorAll("a, button, input, textarea, select, .cursor-pointer, [role='button']");
      interactives.forEach((el) => {
        el.addEventListener("mouseenter", onMouseEnterInteractive);
        el.addEventListener("mouseleave", onMouseLeaveInteractive);
      });
    };

    checkInteractives();
    const observer = new MutationObserver(checkInteractives);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    let animationFrameId: number;
    const follow = () => {
      setTrailing((prev) => ({
        x: prev.x + (position.x - prev.x) * 0.18,
        y: prev.y + (position.y - prev.y) * 0.18,
      }));
      animationFrameId = requestAnimationFrame(follow);
    };
    animationFrameId = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(animationFrameId);
  }, [position]);

  if (!isVisible) return null;

  return (
    <>
      {/* Inner Dot with Dark Green Accent */}
      <div
        className="custom-cursor w-2 h-2 bg-forest dark:bg-emerald-400 rounded-full transition-transform duration-75 pointer-events-none shadow-[0_0_8px_rgba(0,83,67,0.4)]"
        style={{
          transform: `translate3d(${position.x}px, ${position.y}px, 0) translate(-50%, -50%) scale(${isHovered ? 0 : 1})`,
        }}
      />
      {/* Outer Magnetic Ring with Forest Green Interactive Accent */}
      <div
        className={`custom-cursor pointer-events-none transition-all duration-300 ease-out rounded-full ${
          isHovered
            ? "w-12 h-12 bg-forest/15 dark:bg-forest/25 border border-forest dark:border-emerald-400 scale-110 shadow-[0_0_20px_rgba(0,83,67,0.25)]"
            : "w-8 h-8 border border-neutral-900/40 dark:border-white/40 scale-100"
        }`}
        style={{
          transform: `translate3d(${trailing.x}px, ${trailing.y}px, 0) translate(-50%, -50%)`,
        }}
      />
    </>
  );
}

