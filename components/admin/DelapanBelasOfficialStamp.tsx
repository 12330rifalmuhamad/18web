"use client";

import React, { useId } from "react";

interface DelapanBelasOfficialStampProps {
  color?: string;
  size?: number;
  rotation?: number;
  topText?: string;
  centerText?: string;
  bottomText?: string;
  className?: string;
}

/**
 * Generates raw transparent SVG markup for the circular Delapan Belas official stamp.
 * Uses an SVG mask on the inner ring so the horizontal banner stays 100% transparent
 * when layered over handwritten signatures or paper documents.
 */
export function buildOfficialStampSvgString({
  color = "#1d4ed8",
  size = 220,
  topText = "★  DELAPAN BELAS STUDIO  ★",
  centerText = "delapanbelas.pro",
  bottomText = "CREATIVE & PHOTOGRAPHY",
  topPathId = "db-stamp-top",
  bottomPathId = "db-stamp-bottom",
  maskId = "db-stamp-mask",
}: {
  color?: string;
  size?: number;
  topText?: string;
  centerText?: string;
  bottomText?: string;
  topPathId?: string;
  bottomPathId?: string;
  maskId?: string;
}) {
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220" width="${size}" height="${size}">
  <defs>
    <path id="${topPathId}" d="M 32,110 A 78,78 0 1,1 188,110" />
    <path id="${bottomPathId}" d="M 24,114 A 86,86 0 0,0 196,114" />
    <mask id="${maskId}">
      <rect x="0" y="0" width="220" height="220" fill="#ffffff" />
      <rect x="10" y="93" width="200" height="34" fill="#000000" />
    </mask>
  </defs>
  <g fill="none" stroke="${color}">
    <circle cx="110" cy="110" r="102" stroke-width="4" />
    <circle cx="110" cy="110" r="95" stroke-width="1.3" />
    <circle cx="110" cy="110" r="62" stroke-width="1.8" mask="url(#${maskId})" />
    <line x1="20" y1="93" x2="200" y2="93" stroke-width="1.8" />
    <line x1="20" y1="127" x2="200" y2="127" stroke-width="1.8" />
  </g>
  <text fill="${color}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11.5" font-weight="700" letter-spacing="2.2">
    <textPath href="#${topPathId}" startOffset="50%" text-anchor="middle">${esc(topText)}</textPath>
  </text>
  <text fill="${color}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="10.2" font-weight="700" letter-spacing="1.8">
    <textPath href="#${bottomPathId}" startOffset="50%" text-anchor="middle">${esc(bottomText)}</textPath>
  </text>
  <text x="110" y="79" text-anchor="middle" fill="${color}" font-family="Cinzel, Georgia, serif" font-size="11" font-weight="700" letter-spacing="2.5">OFFICIAL</text>
  <text x="110" y="114.5" text-anchor="middle" fill="${color}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="14" font-weight="800" letter-spacing="1.1">${esc(centerText)}</text>
  <text x="110" y="148" text-anchor="middle" fill="${color}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="9" font-weight="700" letter-spacing="2">KARAWANG • ID</text>
</svg>`;
}

export default function DelapanBelasOfficialStamp({
  color = "#1d4ed8",
  size = 112,
  rotation = -10,
  topText = "★  DELAPAN BELAS STUDIO  ★",
  centerText = "delapanbelas.pro",
  bottomText = "CREATIVE & PHOTOGRAPHY",
  className = "",
}: DelapanBelasOfficialStampProps) {
  const uid = useId().replace(/:/g, "");
  const topId = `stamp-top-${uid}`;
  const botId = `stamp-bot-${uid}`;
  const maskId = `stamp-mask-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 220 220"
      width={size}
      height={size}
      style={{
        transform: rotation ? `rotate(${rotation}deg)` : undefined,
      }}
      className={`select-none pointer-events-none ${className}`}
      aria-label="Stempel Resmi Delapan Belas"
    >
      <defs>
        <path id={topId} d="M 32,110 A 78,78 0 1,1 188,110" />
        <path id={botId} d="M 24,114 A 86,86 0 0,0 196,114" />
        <mask id={maskId}>
          <rect x="0" y="0" width="220" height="220" fill="#ffffff" />
          <rect x="10" y="93" width="200" height="34" fill="#000000" />
        </mask>
      </defs>

      <g fill="none" stroke={color}>
        <circle cx="110" cy="110" r="102" strokeWidth="4" />
        <circle cx="110" cy="110" r="95" strokeWidth="1.3" />
        <circle cx="110" cy="110" r="62" strokeWidth="1.8" mask={`url(#${maskId})`} />
        <line x1="20" y1="93" x2="200" y2="93" strokeWidth="1.8" />
        <line x1="20" y1="127" x2="200" y2="127" strokeWidth="1.8" />
      </g>

      <text
        fill={color}
        fontFamily="Plus Jakarta Sans, Arial, sans-serif"
        fontSize="11.5"
        fontWeight="700"
        letterSpacing="2.2"
      >
        <textPath href={`#${topId}`} startOffset="50%" textAnchor="middle">
          {topText}
        </textPath>
      </text>

      <text
        fill={color}
        fontFamily="Plus Jakarta Sans, Arial, sans-serif"
        fontSize="10.2"
        fontWeight="700"
        letterSpacing="1.8"
      >
        <textPath href={`#${botId}`} startOffset="50%" textAnchor="middle">
          {bottomText}
        </textPath>
      </text>

      <text
        x="110"
        y="79"
        textAnchor="middle"
        fill={color}
        fontFamily="Cinzel, Georgia, serif"
        fontSize="11"
        fontWeight="700"
        letterSpacing="2.5"
      >
        OFFICIAL
      </text>

      <text
        x="110"
        y="114.5"
        textAnchor="middle"
        fill={color}
        fontFamily="Plus Jakarta Sans, Arial, sans-serif"
        fontSize="14"
        fontWeight="800"
        letterSpacing="1.1"
      >
        {centerText}
      </text>

      <text
        x="110"
        y="148"
        textAnchor="middle"
        fill={color}
        fontFamily="Plus Jakarta Sans, Arial, sans-serif"
        fontSize="9"
        fontWeight="700"
        letterSpacing="2"
      >
        KARAWANG • ID
      </text>
    </svg>
  );
}
