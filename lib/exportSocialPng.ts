import { SocialPostFormat, SocialSlide } from "./types";
import { FORMAT_DIMENSIONS, getLogoToneHex } from "./socialTemplates";

function loadImageCors(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new window.Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function getCanvasFontName(family: "sans" | "serif" | "display" | "mono") {
  if (family === "serif") return '"Cormorant Garamond", Georgia, serif';
  if (family === "display") return '"Cinzel", Georgia, serif';
  if (family === "mono") return 'ui-monospace, Menlo, monospace';
  return '"Plus Jakarta Sans", Arial, sans-serif';
}

function drawTextWithLetterSpacing(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  letterSpacingPx: number,
  align: "left" | "center" | "right"
) {
  if (Math.abs(letterSpacingPx) < 0.2) {
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
    return;
  }

  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((s, w) => s + w, 0) +
    Math.max(0, chars.length - 1) * letterSpacingPx;

  let cursorX = x;
  if (align === "center") cursorX = x - totalWidth / 2;
  else if (align === "right") cursorX = x - totalWidth;

  ctx.textAlign = "left";
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursorX, y);
    cursorX += widths[i] + letterSpacingPx;
  }
}

function wrapLineToWidth(
  ctx: CanvasRenderingContext2D,
  line: string,
  maxWidth: number,
  letterSpacingPx: number
): string[] {
  const words = line.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];

  const measureWithSpacing = (str: string) => {
    const base = ctx.measureText(str).width;
    return base + Math.max(0, str.length - 1) * letterSpacingPx;
  };

  const out: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (measureWithSpacing(candidate) <= maxWidth) {
      current = candidate;
    } else {
      out.push(current);
      current = words[i];
    }
  }
  out.push(current);
  return out;
}

/**
 * Renders a SocialSlide directly onto a full-resolution HTML5 Canvas (1080×1350 / 1080×1080 / 1080×1920)
 * and triggers an instant crisp PNG download ready for Instagram.
 */
export async function exportSlideToPng(
  slide: SocialSlide,
  format: SocialPostFormat,
  filename = "delapanbelas-feed.png"
): Promise<boolean> {
  const dims = FORMAT_DIMENSIONS[format] || FORMAT_DIMENSIONS["4:5"];
  const canvas = document.createElement("canvas");
  canvas.width = dims.width;
  canvas.height = dims.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  // Ensure web fonts are loaded before measuring text
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  // 1. Background fill
  ctx.fillStyle = slide.bgColor || "#FFFFFF";
  ctx.fillRect(0, 0, dims.width, dims.height);

  // 2. Photo Slots (in order)
  for (const slot of slide.slots || []) {
    const sx = (slot.x / 100) * dims.width;
    const sy = (slot.y / 100) * dims.height;
    const sw = (slot.width / 100) * dims.width;
    const sh = (slot.height / 100) * dims.height;

    const img = slot.url ? await loadImageCors(slot.url) : null;

    ctx.save();
    if (slot.shadow) {
      ctx.shadowColor = "rgba(0,0,0,0.22)";
      ctx.shadowBlur = 32;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 12;
    }

    // Clip rect (rounded if specified)
    const r = slot.borderRadius || 0;
    ctx.beginPath();
    if (r > 0 && typeof ctx.roundRect === "function") {
      ctx.roundRect(sx, sy, sw, sh, r);
    } else {
      ctx.rect(sx, sy, sw, sh);
    }
    if (slot.shadow) {
      ctx.fillStyle = "#e5e7eb";
      ctx.fill();
      ctx.shadowColor = "transparent";
    }
    ctx.clip();

    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const zoom = Math.max(1, slot.zoom || 1);
      const posX = Math.max(0, Math.min(100, slot.objectPosX ?? 50)) / 100;
      const posY = Math.max(0, Math.min(100, slot.objectPosY ?? 50)) / 100;

      const scale = Math.max(sw / img.naturalWidth, sh / img.naturalHeight) * zoom;
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const drawX = sx + (sw - drawW) * posX;
      const drawY = sy + (sh - drawH) * posY;

      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    } else {
      ctx.fillStyle = "#e5e5e0";
      ctx.fillRect(sx, sy, sw, sh);
    }

    ctx.restore();
  }

  // 3. Text Layers
  for (const layer of slide.texts || []) {
    const tx = (layer.x / 100) * dims.width;
    const ty = (layer.y / 100) * dims.height;
    const tw = (layer.width / 100) * dims.width;
    const fontSize = layer.fontSize || 80;
    const lineHeightPx = fontSize * (layer.lineHeight || 1);
    const letterSpacingPx = fontSize * (layer.letterSpacing || 0);
    const align = layer.align || "left";

    const fontWeight = layer.bold ? "800" : "400";
    const fontStyle = layer.italic ? "italic" : "normal";
    ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${getCanvasFontName(
      layer.fontFamily || "sans"
    )}`;
    ctx.textBaseline = "top";

    const rawText = layer.uppercase ? (layer.text || "").toUpperCase() : layer.text || "";
    const paragraphs = rawText.split("\n");
    const wrappedLines: string[] = [];
    for (const p of paragraphs) {
      wrappedLines.push(...wrapLineToWidth(ctx, p, tw, letterSpacingPx));
    }

    if (layer.bgColor && layer.bgColor !== "transparent") {
      const boxH = wrappedLines.length * lineHeightPx + 24;
      ctx.fillStyle = layer.bgColor;
      ctx.fillRect(tx - 12, ty - 12, tw + 24, boxH);
    }

    ctx.fillStyle = layer.color || "#FFFFFF";
    const anchorX =
      align === "center" ? tx + tw / 2 : align === "right" ? tx + tw : tx;

    wrappedLines.forEach((ln, idx) => {
      drawTextWithLetterSpacing(
        ctx,
        ln,
        anchorX,
        ty + idx * lineHeightPx,
        letterSpacingPx,
        align
      );
    });
  }

  // 4. Delapan Belas Logo Badge
  if (slide.logo?.show) {
    const logoImg = await loadImageCors("/logo.png");
    if (logoImg && logoImg.naturalWidth > 0) {
      const lx = (slide.logo.x / 100) * dims.width;
      const ly = (slide.logo.y / 100) * dims.height;
      const lw = (slide.logo.width / 100) * dims.width;
      const lh = lw * (logoImg.naturalHeight / logoImg.naturalWidth);

      // Tint PNG cleanly via offscreen canvas
      const off = document.createElement("canvas");
      off.width = Math.max(1, Math.round(lw));
      off.height = Math.max(1, Math.round(lh));
      const octx = off.getContext("2d");
      if (octx) {
        octx.drawImage(logoImg, 0, 0, off.width, off.height);
        octx.globalCompositeOperation = "source-in";
        octx.fillStyle = getLogoToneHex(slide.logo.tone || "white");
        octx.fillRect(0, 0, off.width, off.height);
        ctx.drawImage(off, lx, ly, lw, lh);
      }
    }
  }

  // 5. Trigger PNG Download
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(false);
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename.endsWith(".png") ? filename : `${filename}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      resolve(true);
    }, "image/png");
  });
}
