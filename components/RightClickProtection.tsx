"use client";

import React, { useEffect, useState } from "react";

export default function RightClickProtection({ enabled }: { enabled: boolean }) {
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const handleContextMenu = (e: MouseEvent) => {
      // Allow right clicks on input/textarea/editable elements
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) {
        return;
      }
      e.preventDefault();
      setShowToast(true);
      const timer = setTimeout(() => setShowToast(false), 2400);
      return () => clearTimeout(timer);
    };

    window.addEventListener("contextmenu", handleContextMenu);
    return () => window.removeEventListener("contextmenu", handleContextMenu);
  }, [enabled]);

  if (!showToast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 bg-neutral-900/90 text-offwhite border border-neutral-700/60 backdrop-blur-md px-4 py-2.5 rounded-full text-xs font-mono tracking-widest uppercase shadow-2xl flex items-center gap-2 animate-fade-in">
      <span className="w-1.5 h-1.5 rounded-full bg-forest animate-pulse" />
      Artwork protected © RC Studio
    </div>
  );
}

