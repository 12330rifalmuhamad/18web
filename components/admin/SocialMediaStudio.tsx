"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  Bold,
  Calendar,
  Check,
  Copy,
  Download,
  Edit,
  GripHorizontal,
  Hash,
  ImagePlus,
  Images,
  Italic,
  LayoutGrid,
  Minus,
  Palette,
  PanelLeft,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Type,
  UploadCloud,
  X,
} from "lucide-react";
import MultiPhotoDropzone, {
  MultiPhotoDropzoneHandle,
} from "./MultiPhotoDropzone";
import {
  SocialLogoBadge,
  SocialPhotoSlot,
  SocialPost,
  SocialPostFormat,
  SocialPostStatus,
  SocialSlide,
  SocialTemplateType,
  SocialTextLayer,
} from "@/lib/types";
import {
  createSlideFromTemplate,
  FORMAT_DIMENSIONS,
  getLogoToneHex,
  IG_BRAND_COLORS,
  IG_HASHTAG_PRESETS,
  SocialTemplateCategory,
  TEMPLATE_CARDS,
  TEMPLATE_CATEGORY_TABS,
} from "@/lib/socialTemplates";
import { exportSlideToPng } from "@/lib/exportSocialPng";

interface CloudinaryAsset {
  public_id: string;
  secure_url: string;
  format: string;
  width: number;
  height: number;
}

interface SocialMediaStudioProps {
  posts: SocialPost[];
  cloudinaryAssets: CloudinaryAsset[];
  onRefresh: () => Promise<void> | void;
  onRefreshCloudinary: () => Promise<void> | void;
  showToast: (type: "success" | "error", message: string) => void;
}

const STATUS_META: Record<
  SocialPostStatus,
  { label: string; badgeClass: string }
> = {
  draft: {
    label: "Draft",
    badgeClass:
      "bg-stone-100 text-stone-700 border-stone-300 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700",
  },
  ready: {
    label: "Siap Posting",
    badgeClass:
      "bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
  },
  scheduled: {
    label: "Terjadwal",
    badgeClass:
      "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  },
  published: {
    label: "Sudah Tayang",
    badgeClass:
      "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  },
};

function getCssFont(family: SocialTextLayer["fontFamily"]) {
  if (family === "serif") return '"Cormorant Garamond", Georgia, serif';
  if (family === "display") return '"Cinzel", Georgia, serif';
  if (family === "mono") return "ui-monospace, Menlo, monospace";
  return '"Plus Jakarta Sans", Arial, sans-serif';
}

function getLogoFilterCss(tone: SocialLogoBadge["tone"]) {
  if (tone === "white") return "none";
  if (tone === "dark") return "brightness(0)";
  if (tone === "forest") {
    return "brightness(0) saturate(100%) invert(18%) sepia(85%) saturate(850%) hue-rotate(128deg) brightness(92%) contrast(98%)";
  }
  // Olive Feed Green (#475A34)
  return "brightness(0) saturate(100%) invert(29%) sepia(26%) saturate(900%) hue-rotate(50deg) brightness(90%) contrast(92%)";
}

/**
 * Reusable mini preview renderer for IG Grid Planner & Saved Cards (exact % coordinates)
 */
function SlideMiniPreview({
  slide,
  format,
}: {
  slide?: SocialSlide;
  format: SocialPostFormat;
}) {
  const dims = FORMAT_DIMENSIONS[format] || FORMAT_DIMENSIONS["4:5"];
  if (!slide) {
    return (
      <div
        style={{ aspectRatio: dims.ratioCss }}
        className="w-full bg-[#475A34] flex items-center justify-center text-white text-xs"
      >
        Kosong
      </div>
    );
  }

  return (
    <div
      style={{
        aspectRatio: dims.ratioCss,
        backgroundColor: slide.bgColor || "#FFFFFF",
      }}
      className="relative w-full overflow-hidden select-none"
    >
      {(slide.slots || []).map((slot) => (
        <div
          key={slot.id}
          style={{
            position: "absolute",
            left: `${slot.x}%`,
            top: `${slot.y}%`,
            width: `${slot.width}%`,
            height: `${slot.height}%`,
            borderRadius: slot.borderRadius ? `${slot.borderRadius}px` : undefined,
            boxShadow: slot.shadow ? "0 6px 18px rgba(0,0,0,0.22)" : undefined,
          }}
          className="overflow-hidden bg-neutral-200"
        >
          {slot.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={slot.url}
              alt=""
              style={{
                objectPosition: `${slot.objectPosX ?? 50}% ${slot.objectPosY ?? 50}%`,
                transform:
                  slot.zoom && slot.zoom > 1 ? `scale(${slot.zoom})` : undefined,
              }}
              className="w-full h-full object-cover"
            />
          )}
        </div>
      ))}

      {(slide.texts || []).map((layer) => {
        // Scale 1080px font proportionally for ~220px card preview via CSS container-relative calc or scale transform
        const scaleRatio = 100 / 1080;
        return (
          <div
            key={layer.id}
            style={{
              position: "absolute",
              left: `${layer.x}%`,
              top: `${layer.y}%`,
              width: `${layer.width}%`,
              fontFamily: getCssFont(layer.fontFamily),
              fontSize: `clamp(7px, ${Number((layer.fontSize * scaleRatio * 2.2).toFixed(2))}px, 34px)`,
              lineHeight: layer.lineHeight,
              letterSpacing: `${layer.letterSpacing}em`,
              fontWeight: layer.bold ? 800 : 400,
              fontStyle: layer.italic ? "italic" : "normal",
              textTransform: layer.uppercase ? "uppercase" : "none",
              textAlign: layer.align || "left",
              color: layer.color,
              backgroundColor:
                layer.bgColor && layer.bgColor !== "transparent"
                  ? layer.bgColor
                  : undefined,
              whiteSpace: "pre-wrap",
            }}
          >
            {layer.text}
          </div>
        );
      })}

      {slide.logo?.show && (
        <div
          style={{
            position: "absolute",
            left: `${slide.logo.x}%`,
            top: `${slide.logo.y}%`,
            width: `${slide.logo.width}%`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Delapan Belas"
            style={{ filter: getLogoFilterCss(slide.logo.tone) }}
            className="w-full h-auto object-contain"
          />
        </div>
      )}
    </div>
  );
}

type SelectedCanvasItem =
  | { type: "slot"; id: string }
  | { type: "text"; id: string }
  | { type: "logo" }
  | null;

export default function SocialMediaStudio({
  posts,
  cloudinaryAssets,
  onRefresh,
  onRefreshCloudinary,
  showToast,
}: SocialMediaStudioProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<SocialPost | null>(null);
  const [railTab, setRailTab] = useState<"template" | "photos" | "text" | "caption">("template");
  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [photoSearch, setPhotoSearch] = useState("");
  const [stageDragOver, setStageDragOver] = useState(false);
  const dropzoneRef = useRef<MultiPhotoDropzoneHandle>(null);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [templateCategory, setTemplateCategory] =
    useState<SocialTemplateCategory>("all");

  const filteredTemplates = useMemo(
    () =>
      templateCategory === "all"
        ? TEMPLATE_CARDS
        : TEMPLATE_CARDS.filter((t) => t.category === templateCategory),
    [templateCategory]
  );

  // Editor state
  const [postTitle, setPostTitle] = useState("Graduation Feed Baru");
  const [format, setFormat] = useState<SocialPostFormat>("4:5");
  const [templateType, setTemplateType] = useState<SocialTemplateType>("title-olive");
  const [status, setStatus] = useState<SocialPostStatus>("draft");
  const [scheduledDate, setScheduledDate] = useState("");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState(IG_HASHTAG_PRESETS[0].tags);
  const [slides, setSlides] = useState<SocialSlide[]>([
    createSlideFromTemplate("title-olive"),
  ]);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [selected, setSelected] = useState<SelectedCanvasItem>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    target: "text" | "logo";
    id?: string;
    mode: "move" | "resize";
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
  } | null>(null);

  const activeSlide = slides[activeSlideIdx] || slides[0];
  const dims = FORMAT_DIMENSIONS[format] || FORMAT_DIMENSIONS["4:5"];

  // Logical canvas preview width in px (so font sizes scale cleanly 1:1 with 1080px!)
  const previewScaleWidth = 378; // 378 / 1080 = 0.35 exact ratio!
  const fontScale = previewScaleWidth / dims.width;

  // Global pointer drag & resize inside IG Canvas
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const st = dragRef.current;
      const box = stageRef.current?.getBoundingClientRect();
      if (!st || !box) return;

      const dxPct = ((e.clientX - st.startX) / box.width) * 100;
      const dyPct = ((e.clientY - st.startY) / box.height) * 100;

      setSlides((prev) =>
        prev.map((sl, idx) => {
          if (idx !== activeSlideIdx) return sl;
          if (st.target === "logo") {
            if (st.mode === "move") {
              return {
                ...sl,
                logo: {
                  ...sl.logo,
                  x: Math.max(0, Math.min(92, Number((st.origX + dxPct).toFixed(1)))),
                  y: Math.max(0, Math.min(94, Number((st.origY + dyPct).toFixed(1)))),
                },
              };
            }
            return {
              ...sl,
              logo: {
                ...sl.logo,
                width: Math.max(8, Math.min(60, Number((st.origW + dxPct).toFixed(1)))),
              },
            };
          }

          return {
            ...sl,
            texts: sl.texts.map((t) => {
              if (t.id !== st.id) return t;
              if (st.mode === "move") {
                return {
                  ...t,
                  x: Math.max(0, Math.min(95, Number((st.origX + dxPct).toFixed(1)))),
                  y: Math.max(0, Math.min(95, Number((st.origY + dyPct).toFixed(1)))),
                };
              }
              return {
                ...t,
                width: Math.max(15, Math.min(100 - t.x, Number((st.origW + dxPct).toFixed(1)))),
              };
            }),
          };
        })
      );
    };

    const onUp = () => {
      dragRef.current = null;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [activeSlideIdx]);

  const filteredAssets = useMemo(() => {
    const q = photoSearch.trim().toLowerCase();
    if (!q) return cloudinaryAssets;
    return cloudinaryAssets.filter((a) =>
      a.public_id.toLowerCase().includes(q)
    );
  }, [cloudinaryAssets, photoSearch]);

  const assetUrls = useMemo(
    () => cloudinaryAssets.map((a) => a.secure_url),
    [cloudinaryAssets]
  );

  const openNewFromTemplate = (tpl: SocialTemplateType) => {
    setEditingPost(null);
    const card = TEMPLATE_CARDS.find((c) => c.id === tpl);
    setPostTitle(card ? card.name : "IG Feed Baru");
    setFormat("4:5");
    setTemplateType(tpl);
    setStatus("draft");
    setScheduledDate("");
    setCaption("");
    setHashtags(IG_HASHTAG_PRESETS[0].tags);
    setSlides([createSlideFromTemplate(tpl, assetUrls)]);
    setActiveSlideIdx(0);
    setSelected(null);
    setRailTab(tpl === "collage-3x3" || tpl === "dual-layered" || tpl === "framed-single" ? "photos" : "template");
    setEditorOpen(true);
  };

  const openEditPost = (post: SocialPost) => {
    setEditingPost(post);
    setPostTitle(post.title);
    setFormat(post.format || "4:5");
    setTemplateType(post.templateType || "title-olive");
    setStatus(post.status || "draft");
    setScheduledDate(post.scheduledDate || "");
    setCaption(post.caption || "");
    setHashtags(post.hashtags || "");
    setSlides(
      post.slides && post.slides.length > 0
        ? post.slides
        : [createSlideFromTemplate(post.templateType || "title-olive", assetUrls)]
    );
    setActiveSlideIdx(0);
    setSelected(null);
    setEditorOpen(true);
  };

  const updateActiveSlide = (updater: (slide: SocialSlide) => SocialSlide) => {
    setSlides((prev) => prev.map((sl, idx) => (idx === activeSlideIdx ? updater(sl) : sl)));
  };

  const handleAssignPhotoToSlot = (url: string) => {
    if (!activeSlide) return;
    if (selected?.type === "slot") {
      updateActiveSlide((sl) => ({
        ...sl,
        slots: sl.slots.map((s) => (s.id === selected.id ? { ...s, url } : s)),
      }));
      return;
    }

    // Otherwise fill first empty slot, or slot 0, or create a new full-canvas photo slot
    const emptySlot = activeSlide.slots.find((s) => !s.url);
    const targetSlot = emptySlot || activeSlide.slots[0];
    if (targetSlot) {
      updateActiveSlide((sl) => ({
        ...sl,
        slots: sl.slots.map((s) => (s.id === targetSlot.id ? { ...s, url } : s)),
      }));
      setSelected({ type: "slot", id: targetSlot.id });
    } else {
      const newId = `slot-${Date.now()}`;
      updateActiveSlide((sl) => ({
        ...sl,
        slots: [
          ...sl.slots,
          {
            id: newId,
            x: 8,
            y: 8,
            width: 84,
            height: 84,
            url,
            objectPosX: 50,
            objectPosY: 40,
            zoom: 1,
            borderRadius: 0,
            shadow: false,
          },
        ],
      }));
      setSelected({ type: "slot", id: newId });
    }
  };

  const handleAutoFillAllSlots = () => {
    if (!activeSlide || activeSlide.slots.length === 0) {
      showToast("error", "Slide ini tidak memiliki kotak foto. Pilih template Kolase atau Foto dulu.");
      return;
    }
    if (assetUrls.length === 0) {
      showToast("error", "Belum ada foto di Cloudinary 18web.");
      return;
    }
    updateActiveSlide((sl) => ({
      ...sl,
      slots: sl.slots.map((slot, i) => ({
        ...slot,
        url: assetUrls[i % assetUrls.length],
      })),
    }));
    showToast("success", `${activeSlide.slots.length} kotak foto terisi otomatis!`);
  };

  const handleUploadedPhotoReady = (secureUrl: string) => {
    updateActiveSlide((sl) => {
      if (sl.slots.length === 0) {
        return {
          ...sl,
          slots: [
            {
              id: `slot-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              x: 10,
              y: 11,
              width: 80,
              height: 78,
              url: secureUrl,
              objectPosX: 50,
              objectPosY: 40,
              zoom: 1,
              borderRadius: 0,
              shadow: false,
            },
          ],
        };
      }

      // Prefer selected slot if it is empty; otherwise next empty slot; fallback selected or first
      const selId = selected?.type === "slot" ? selected.id : null;
      const selSlot = selId ? sl.slots.find((s) => s.id === selId) : undefined;
      const emptySlot = sl.slots.find((s) => !s.url);
      const targetId =
        selSlot && !selSlot.url
          ? selSlot.id
          : emptySlot?.id || selSlot?.id || sl.slots[0].id;

      return {
        ...sl,
        slots: sl.slots.map((s) =>
          s.id === targetId ? { ...s, url: secureUrl } : s
        ),
      };
    });
  };

  const addTextLayer = (preset: "ig-title" | "subtitle" | "body") => {
    const id = `txt-${Date.now()}`;
    const isLightBg = ["#F4F4F1", "#FFFFFF", "#D6CFC2"].includes(
      (activeSlide?.bgColor || "").toUpperCase()
    );
    const defaultColor = isLightBg ? "#475A34" : "#FFFFFF";

    const layer: SocialTextLayer =
      preset === "ig-title"
        ? {
            id,
            x: 4,
            y: 30,
            width: 92,
            text: "JUDUL\nSESSION\nBARU",
            fontFamily: "sans",
            fontSize: 120,
            lineHeight: 0.86,
            letterSpacing: -0.05,
            bold: true,
            uppercase: true,
            align: "left",
            color: defaultColor,
          }
        : preset === "subtitle"
        ? {
            id,
            x: 6,
            y: 12,
            width: 88,
            text: "SUBJUDUL / KETERANGAN",
            fontFamily: "sans",
            fontSize: 44,
            lineHeight: 1.1,
            letterSpacing: 0.04,
            bold: true,
            uppercase: true,
            align: "left",
            color: defaultColor,
          }
        : {
            id,
            x: 6,
            y: 74,
            width: 72,
            text: "Karawang • Delapanbelas.pro",
            fontFamily: "sans",
            fontSize: 32,
            lineHeight: 1.3,
            letterSpacing: 0,
            bold: false,
            uppercase: false,
            align: "left",
            color: defaultColor,
          };

    updateActiveSlide((sl) => ({
      ...sl,
      texts: [...sl.texts, layer],
    }));
    setSelected({ type: "text", id });
  };

  const handleSavePost = async () => {
    setSaving(true);
    try {
      const payload = {
        title: postTitle.trim() || "IG Feed Delapan Belas",
        format,
        templateType,
        status,
        scheduledDate,
        caption,
        hashtags,
        slides,
        thumbnailUrl: slides[0]?.slots?.find((s) => s.url)?.url || "",
      };

      const res = await fetch("/api/social-posts", {
        method: editingPost ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingPost ? { id: editingPost.id, ...payload } : payload
        ),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setEditingPost(data.data);
        showToast("success", `Desain "${data.data.title}" tersimpan!`);
        await onRefresh();
      } else {
        showToast("error", data.error || "Gagal menyimpan desain feed.");
      }
    } catch (err) {
      showToast("error", (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleExportPng = async (allSlides = false) => {
    setExporting(true);
    try {
      const slug = (postTitle || "delapanbelas-feed")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");

      if (allSlides) {
        for (let i = 0; i < slides.length; i++) {
          await exportSlideToPng(
            slides[i],
            format,
            `${slug}-slide-${i + 1}.png`
          );
        }
        showToast("success", `${slides.length} slide PNG (1080px) diunduh!`);
      } else {
        await exportSlideToPng(
          activeSlide,
          format,
          `${slug}-slide-${activeSlideIdx + 1}.png`
        );
        showToast("success", "PNG resolusi Instagram (1080px) berhasil diunduh!");
      }
    } catch (err) {
      showToast("error", "Gagal export PNG: " + (err as Error).message);
    } finally {
      setExporting(false);
    }
  };

  const handleDeletePost = async (post: SocialPost) => {
    if (!confirm(`Hapus desain IG "${post.title}"?`)) return;
    const res = await fetch(`/api/social-posts?id=${post.id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast("success", "Desain IG dihapus.");
      await onRefresh();
    } else {
      showToast("error", "Gagal menghapus desain.");
    }
  };

  const handleDuplicatePost = async (post: SocialPost) => {
    const res = await fetch("/api/social-posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: `${post.title} (Copy)`,
        format: post.format,
        templateType: post.templateType,
        status: "draft",
        scheduledDate: "",
        caption: post.caption || "",
        hashtags: post.hashtags || "",
        slides: post.slides,
        thumbnailUrl: post.thumbnailUrl || "",
      }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast("success", "Desain diduplikat!");
      await onRefresh();
    }
  };

  const selectedSlot: SocialPhotoSlot | null =
    selected?.type === "slot"
      ? activeSlide?.slots.find((s) => s.id === selected.id) || null
      : null;

  const selectedText: SocialTextLayer | null =
    selected?.type === "text"
      ? activeSlide?.texts.find((t) => t.id === selected.id) || null
      : null;

  // ==========================
  // VIEW 1: IG GRID PLANNER & SAVED DESIGNS
  // ==========================
  if (!editorOpen) {
    return (
      <div className="space-y-8 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/10 dark:border-white/10">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] font-mono text-forest block mb-1">
              Canva-Style Social Media Designer
            </span>
            <h1 className="font-serif text-3xl font-light text-noir-900 dark:text-offwhite">
              IG Feeds Studio &amp; Grid Planner
            </h1>
            <p className="text-xs text-noir-500 dark:text-noir-400 mt-1">
              Desain feed Instagram Delapan Belas (4:5 1080×1350px) langsung pakai foto Cloudinary, preview pola grid 3 kolom, dan export PNG siap upload.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openNewFromTemplate("title-olive")}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-forest text-white text-xs uppercase tracking-[0.15em] font-medium hover:bg-forest-light transition-colors rounded-sm shrink-0"
          >
            <Plus size={15} />
            <span>Buat Feed IG Baru</span>
          </button>
        </div>

        {/* Quick-Start Delapan Belas Templates Strip */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-noir-500">
              Mulai Cepat dari {TEMPLATE_CARDS.length} Pilihan Layout Delapan Belas
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TEMPLATE_CATEGORY_TABS.map((cat) => {
                const count =
                  cat.id === "all"
                    ? TEMPLATE_CARDS.length
                    : TEMPLATE_CARDS.filter((t) => t.category === cat.id).length;
                const active = templateCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setTemplateCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-sm text-[11px] font-medium transition-colors border ${
                      active
                        ? "bg-forest text-white border-forest"
                        : "bg-white dark:bg-noir-900 text-noir-600 dark:text-noir-300 border-black/10 dark:border-white/10 hover:border-forest"
                    }`}
                  >
                    {cat.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {filteredTemplates.map((tpl) => {
              const sampleSlide = createSlideFromTemplate(tpl.id, assetUrls.slice(0, 9));
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => openNewFromTemplate(tpl.id)}
                  className="group text-left bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 hover:border-forest rounded-sm overflow-hidden shadow-sm transition-all flex flex-col relative"
                >
                  <div className="w-full overflow-hidden border-b border-black/5 dark:border-white/5 group-hover:scale-[1.02] transition-transform relative">
                    <SlideMiniPreview slide={sampleSlide} format="4:5" />
                    <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-black/65 backdrop-blur-sm text-white text-[9px] font-mono rounded-sm">
                      {tpl.slotCount === 0 ? "Cover" : `${tpl.slotCount} Foto`}
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-medium text-noir-900 dark:text-offwhite truncate">
                      {tpl.name}
                    </p>
                    <p className="text-[10px] text-noir-400 line-clamp-2 mt-0.5 leading-snug">
                      {tpl.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Saved Designs + 3-Column IG Grid Simulator */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Saved Designs List */}
          <div className="xl:col-span-7 space-y-4">
            <h2 className="font-serif text-xl text-noir-900 dark:text-offwhite">
              Proyek Desain Feed Tersimpan ({posts.length})
            </h2>

            {posts.length === 0 ? (
              <div className="p-10 text-center bg-white dark:bg-noir-900 border border-dashed border-black/15 dark:border-white/15 rounded-sm space-y-3">
                <LayoutGrid size={28} className="mx-auto text-noir-400" />
                <p className="text-sm text-noir-500">
                  Belum ada desain feed tersimpan. Klik salah satu template di atas untuk mulai membuat feed Instagram!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {posts.map((post) => {
                  const stMeta = STATUS_META[post.status] || STATUS_META.draft;
                  return (
                    <div
                      key={post.id}
                      className="bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm overflow-hidden shadow-sm flex flex-col"
                    >
                      <div
                        onClick={() => openEditPost(post)}
                        className="cursor-pointer relative group"
                      >
                        <SlideMiniPreview slide={post.slides?.[0]} format={post.format} />
                        {post.slides && post.slides.length > 1 && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 bg-black/70 text-white text-[10px] font-mono rounded">
                            {post.slides.length} Slide
                          </span>
                        )}
                      </div>

                      <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-2 py-0.5 text-[9px] font-mono uppercase rounded border ${stMeta.badgeClass}`}
                            >
                              {stMeta.label}
                            </span>
                            <span className="text-[10px] font-mono text-noir-400">
                              {post.format}
                            </span>
                          </div>
                          <h3 className="font-medium text-sm text-noir-900 dark:text-offwhite mt-1.5 truncate">
                            {post.title}
                          </h3>
                          {post.scheduledDate && (
                            <p className="text-[11px] text-noir-500 flex items-center gap-1 mt-0.5">
                              <Calendar size={11} />
                              <span>Jadwal: {post.scheduledDate}</span>
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-black/5 dark:border-white/5">
                          <button
                            type="button"
                            onClick={() => openEditPost(post)}
                            className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 hover:bg-forest hover:text-white text-xs rounded-sm transition-colors"
                          >
                            <Edit size={12} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (post.slides?.[0]) {
                                await exportSlideToPng(
                                  post.slides[0],
                                  post.format,
                                  `${post.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`
                                );
                                showToast("success", "PNG 1080px diunduh!");
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-forest/40 text-forest hover:bg-forest hover:text-white text-xs rounded-sm transition-colors"
                            title="Export PNG"
                          >
                            <Download size={12} />
                            <span>PNG</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicatePost(post)}
                            className="p-1.5 border border-black/15 dark:border-white/15 hover:border-forest rounded-sm"
                            title="Duplikat"
                          >
                            <Copy size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePost(post)}
                            className="p-1.5 text-red-500 hover:text-red-700"
                            title="Hapus"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Live 3-Column IG Grid Simulator */}
          <div className="xl:col-span-5 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm p-4 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-black/10 dark:border-white/10">
              <div className="flex items-center gap-2">
                <LayoutGrid size={16} className="text-forest" />
                <div>
                  <span className="text-xs font-semibold block">
                    Simulasi Tampilan Feed IG (3 Kolom)
                  </span>
                  <span className="text-[10px] text-noir-400 font-mono">
                    @delapanbelas.project • Pola 4:5
                  </span>
                </div>
              </div>
              <LayoutGrid size={15} className="text-noir-400" />
            </div>

            <div className="grid grid-cols-3 gap-1 bg-white p-1 border border-black/10 rounded-sm">
              {(posts.length > 0
                ? posts.slice(0, 9).map((p) => ({
                    id: p.id,
                    slide: p.slides?.[0],
                    format: p.format,
                    post: p,
                  }))
                : [
                    "title-olive",
                    "framed-single",
                    "collage-3x3",
                    "dual-layered",
                    "title-white",
                    "framed-single",
                  ].map((tpl, i) => ({
                    id: `demo-${i}`,
                    slide: createSlideFromTemplate(
                      tpl as SocialTemplateType,
                      assetUrls.slice(i, i + 9)
                    ),
                    format: "4:5" as SocialPostFormat,
                    post: null as SocialPost | null,
                    tpl: tpl as SocialTemplateType,
                  }))
              ).map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => {
                    if (tile.post) openEditPost(tile.post);
                    else if ("tpl" in tile && tile.tpl) openNewFromTemplate(tile.tpl);
                  }}
                  className="relative overflow-hidden hover:opacity-90 transition-opacity"
                  title={tile.post ? `Edit "${tile.post.title}"` : "Klik untuk pakai template ini"}
                >
                  <SlideMiniPreview slide={tile.slide} format={tile.format} />
                </button>
              ))}
            </div>
            <p className="text-[11px] text-noir-400 text-center">
              {posts.length > 0
                ? "Klik tile feed mana saja untuk langsung mengedit."
                : "Contoh pratinjau pola selang-seling feed Anda. Klik tile untuk mulai desain."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ==========================
  // VIEW 2: CANVA-STYLE IG FEEDS EDITOR
  // ==========================
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#e6e9ef] dark:bg-[#121316]">
      {/* TOP CANVA BAR */}
      <header className="bg-[#18191B] text-white px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setEditorOpen(false)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Grid Planner</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileRailOpen((v) => !v)}
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs"
          >
            <PanelLeft size={14} />
            <span>Alat Desain</span>
          </button>

          <div className="hidden md:flex items-center gap-2">
            <Sparkles size={14} className="text-emerald-400" />
            <input
              type="text"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              className="bg-white/5 hover:bg-white/10 focus:bg-white/15 px-2.5 py-1 rounded text-xs text-white outline-none w-48"
              placeholder="Judul proyek feed..."
            />
          </div>

          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as SocialPostFormat)}
            className="bg-white/10 border border-white/15 text-white text-xs px-2 py-1 rounded outline-none"
          >
            <option value="4:5" className="text-black">Feed 4:5 (1080×1350)</option>
            <option value="1:1" className="text-black">Square 1:1 (1080×1080)</option>
            <option value="9:16" className="text-black">Story 9:16 (1080×1920)</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as SocialPostStatus)}
            className="bg-white/10 border border-white/15 text-white text-xs px-2 py-1 rounded outline-none hidden sm:block"
          >
            <option value="draft" className="text-black">Draft</option>
            <option value="ready" className="text-black">Siap Posting</option>
            <option value="scheduled" className="text-black">Terjadwal</option>
            <option value="published" className="text-black">Sudah Tayang</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={handleSavePost}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs transition-colors"
          >
            <Check size={14} />
            <span>{saving ? "Menyimpan..." : "Simpan"}</span>
          </button>

          <button
            type="button"
            disabled={exporting}
            onClick={() => handleExportPng(false)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#475A34] hover:bg-[#597042] text-white text-xs font-medium transition-colors"
          >
            <Download size={14} />
            <span>{exporting ? "Merender..." : "Export PNG (1080px)"}</span>
          </button>

          {slides.length > 1 && (
            <button
              type="button"
              disabled={exporting}
              onClick={() => handleExportPng(true)}
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#005343] hover:bg-[#0d705c] text-white text-xs"
            >
              <Download size={13} />
              <span>Semua ({slides.length})</span>
            </button>
          )}
        </div>
      </header>

      {/* CONTEXT FORMATTING RIBBON */}
      <div className="bg-white dark:bg-[#1E2025] border-b border-black/10 dark:border-white/10 px-3 sm:px-5 py-1.5 flex flex-wrap items-center gap-2 text-xs text-noir-800 dark:text-neutral-200 shrink-0">
        {selectedText ? (
          <>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-black/5 dark:bg-white/10">
              Teks Dipilih
            </span>
            <select
              value={selectedText.fontFamily}
              onChange={(e) =>
                updateActiveSlide((sl) => ({
                  ...sl,
                  texts: sl.texts.map((t) =>
                    t.id === selectedText.id
                      ? { ...t, fontFamily: e.target.value as SocialTextLayer["fontFamily"] }
                      : t
                  ),
                }))
              }
              className="bg-offwhite-alt dark:bg-[#2A2D34] border border-black/10 dark:border-white/10 px-2 py-1 rounded text-xs"
            >
              <option value="sans">Plus Jakarta Sans</option>
              <option value="serif">Cormorant Serif</option>
              <option value="display">Cinzel Display</option>
              <option value="mono">Monospace</option>
            </select>

            <div className="inline-flex items-center border border-black/10 dark:border-white/10 rounded">
              <button
                type="button"
                onClick={() =>
                  updateActiveSlide((sl) => ({
                    ...sl,
                    texts: sl.texts.map((t) =>
                      t.id === selectedText.id
                        ? { ...t, fontSize: Math.max(20, t.fontSize - 6) }
                        : t
                    ),
                  }))
                }
                className="px-1.5 py-1 hover:bg-black/5"
              >
                <Minus size={12} />
              </button>
              <span className="px-2 font-mono text-[11px]">{selectedText.fontSize}</span>
              <button
                type="button"
                onClick={() =>
                  updateActiveSlide((sl) => ({
                    ...sl,
                    texts: sl.texts.map((t) =>
                      t.id === selectedText.id
                        ? { ...t, fontSize: Math.min(260, t.fontSize + 6) }
                        : t
                    ),
                  }))
                }
                className="px-1.5 py-1 hover:bg-black/5"
              >
                <Plus size={12} />
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                updateActiveSlide((sl) => ({
                  ...sl,
                  texts: sl.texts.map((t) =>
                    t.id === selectedText.id ? { ...t, bold: !t.bold } : t
                  ),
                }))
              }
              className={`p-1.5 rounded ${selectedText.bold ? "bg-[#475A34] text-white" : "hover:bg-black/5"}`}
              title="Bold"
            >
              <Bold size={13} />
            </button>
            <button
              type="button"
              onClick={() =>
                updateActiveSlide((sl) => ({
                  ...sl,
                  texts: sl.texts.map((t) =>
                    t.id === selectedText.id ? { ...t, italic: !t.italic } : t
                  ),
                }))
              }
              className={`p-1.5 rounded ${selectedText.italic ? "bg-[#475A34] text-white" : "hover:bg-black/5"}`}
              title="Italic"
            >
              <Italic size={13} />
            </button>
            <button
              type="button"
              onClick={() =>
                updateActiveSlide((sl) => ({
                  ...sl,
                  texts: sl.texts.map((t) =>
                    t.id === selectedText.id ? { ...t, uppercase: !t.uppercase } : t
                  ),
                }))
              }
              className={`px-2 py-1 rounded text-[11px] font-mono ${selectedText.uppercase ? "bg-[#475A34] text-white" : "hover:bg-black/5"}`}
              title="Huruf Kapital Semua"
            >
              AA
            </button>

            <div className="inline-flex items-center gap-0.5 border-l border-black/10 pl-2">
              {(
                [
                  { val: "left", icon: AlignLeft },
                  { val: "center", icon: AlignCenter },
                  { val: "right", icon: AlignRight },
                ] as const
              ).map((al) => {
                const Icon = al.icon;
                return (
                  <button
                    key={al.val}
                    type="button"
                    onClick={() =>
                      updateActiveSlide((sl) => ({
                        ...sl,
                        texts: sl.texts.map((t) =>
                          t.id === selectedText.id ? { ...t, align: al.val } : t
                        ),
                      }))
                    }
                    className={`p-1.5 rounded ${
                      (selectedText.align || "left") === al.val
                        ? "bg-[#475A34] text-white"
                        : "hover:bg-black/5"
                    }`}
                  >
                    <Icon size={13} />
                  </button>
                );
              })}
            </div>

            {/* Line Height & Spacing Quick Pills */}
            <select
              value={String(selectedText.lineHeight)}
              onChange={(e) =>
                updateActiveSlide((sl) => ({
                  ...sl,
                  texts: sl.texts.map((t) =>
                    t.id === selectedText.id
                      ? { ...t, lineHeight: Number(e.target.value) }
                      : t
                  ),
                }))
              }
              className="bg-offwhite-alt dark:bg-[#2A2D34] border border-black/10 px-1.5 py-1 rounded text-[11px]"
              title="Jarak Baris"
            >
              <option value="0.86">Baris Rapat (Feed IG)</option>
              <option value="1">Baris Sedang</option>
              <option value="1.25">Baris Normal</option>
            </select>

            <div className="inline-flex items-center gap-1 border-l border-black/10 pl-2">
              {["#FFFFFF", "#475A34", "#005343", "#141414", "#D6CFC2"].map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() =>
                    updateActiveSlide((sl) => ({
                      ...sl,
                      texts: sl.texts.map((t) =>
                        t.id === selectedText.id ? { ...t, color: col } : t
                      ),
                    }))
                  }
                  style={{ backgroundColor: col }}
                  className={`w-4 h-4 rounded-full border ${
                    selectedText.color === col ? "ring-2 ring-[#475A34]" : "border-black/25"
                  }`}
                />
              ))}
              <input
                type="color"
                value={selectedText.color}
                onChange={(e) =>
                  updateActiveSlide((sl) => ({
                    ...sl,
                    texts: sl.texts.map((t) =>
                      t.id === selectedText.id ? { ...t, color: e.target.value } : t
                    ),
                  }))
                }
                className="w-5 h-5 p-0 border-0 bg-transparent cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                updateActiveSlide((sl) => ({
                  ...sl,
                  texts: sl.texts.filter((t) => t.id !== selectedText.id),
                }));
                setSelected(null);
              }}
              className="p-1.5 text-red-500 hover:bg-red-500/10 rounded ml-auto"
              title="Hapus Text Box"
            >
              <Trash2 size={13} />
            </button>
          </>
        ) : selectedSlot ? (
          <>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-black/5 dark:bg-white/10">
              Kotak Foto Dipilih
            </span>
            <button
              type="button"
              onClick={() => setRailTab("photos")}
              className="px-2.5 py-1 bg-[#475A34] text-white rounded text-xs inline-flex items-center gap-1"
            >
              <Images size={12} />
              <span>Pilih / Ganti Foto</span>
            </button>
            <label className="inline-flex items-center gap-1.5 text-[11px]">
              <span>Zoom:</span>
              <input
                type="range"
                min={1}
                max={2.2}
                step={0.05}
                value={selectedSlot.zoom || 1}
                onChange={(e) =>
                  updateActiveSlide((sl) => ({
                    ...sl,
                    slots: sl.slots.map((s) =>
                      s.id === selectedSlot.id
                        ? { ...s, zoom: Number(e.target.value) }
                        : s
                    ),
                  }))
                }
                className="w-20 accent-[#475A34]"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 text-[11px]">
              <span>Geser Vertikal:</span>
              <input
                type="range"
                min={0}
                max={100}
                value={selectedSlot.objectPosY ?? 50}
                onChange={(e) =>
                  updateActiveSlide((sl) => ({
                    ...sl,
                    slots: sl.slots.map((s) =>
                      s.id === selectedSlot.id
                        ? { ...s, objectPosY: Number(e.target.value) }
                        : s
                    ),
                  }))
                }
                className="w-20 accent-[#475A34]"
              />
            </label>
            <div className="inline-flex items-center gap-1 ml-auto">
              <button
                type="button"
                onClick={() =>
                  updateActiveSlide((sl) => ({
                    ...sl,
                    slots: sl.slots.map((s) =>
                      s.id === selectedSlot.id ? { ...s, url: "" } : s
                    ),
                  }))
                }
                className="px-2 py-1 text-amber-600 hover:bg-amber-500/10 rounded text-xs"
              >
                Kosongkan
              </button>
              <button
                type="button"
                onClick={() => {
                  updateActiveSlide((sl) => ({
                    ...sl,
                    slots: sl.slots.filter((s) => s.id !== selectedSlot.id),
                  }));
                  setSelected(null);
                }}
                className="px-2 py-1 text-red-500 hover:bg-red-500/10 rounded text-xs inline-flex items-center gap-1"
                title="Hapus Kotak Foto"
              >
                <Trash2 size={12} />
                <span>Hapus</span>
              </button>
            </div>
          </>
        ) : selected?.type === "logo" ? (
          <>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-black/5 dark:bg-white/10">
              Logo Delapan Belas
            </span>
            {(
              [
                { id: "white", label: "Putih" },
                { id: "olive", label: "Hijau Olive" },
                { id: "forest", label: "Hijau Forest" },
                { id: "dark", label: "Hitam" },
              ] as const
            ).map((tn) => (
              <button
                key={tn.id}
                type="button"
                onClick={() =>
                  updateActiveSlide((sl) => ({
                    ...sl,
                    logo: { ...sl.logo, tone: tn.id },
                  }))
                }
                className={`px-2.5 py-1 rounded text-xs border ${
                  activeSlide?.logo.tone === tn.id
                    ? "bg-[#475A34] text-white border-[#475A34]"
                    : "border-black/15"
                }`}
              >
                {tn.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                updateActiveSlide((sl) => ({
                  ...sl,
                  logo: { ...sl.logo, show: false },
                }));
                setSelected(null);
              }}
              className="px-2 py-1 text-red-500 hover:bg-red-500/10 rounded text-xs ml-auto"
            >
              Sembunyikan Logo
            </button>
          </>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono uppercase text-noir-500">
              Warna Latar Kanvas:
            </span>
            {IG_BRAND_COLORS.map((bg) => (
              <button
                key={bg.hex}
                type="button"
                onClick={() =>
                  updateActiveSlide((sl) => ({ ...sl, bgColor: bg.hex }))
                }
                style={{ backgroundColor: bg.hex }}
                className={`w-5 h-5 rounded-full border ${
                  activeSlide?.bgColor === bg.hex
                    ? "ring-2 ring-[#475A34]"
                    : "border-black/25"
                }`}
                title={bg.name}
              />
            ))}
            <span className="text-[11px] text-noir-400 pl-2">
              Klik teks, foto, atau logo pada kanvas untuk mengedit langsung.
            </span>
          </div>
        )}
      </div>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* LEFT TOOL RAIL */}
        <aside
          className={`${
            mobileRailOpen
              ? "fixed inset-y-12 left-0 z-40 flex w-72 shadow-2xl"
              : "hidden lg:flex w-72"
          } bg-[#25262B] text-neutral-200 border-r border-white/10 flex-col shrink-0`}
        >
          <div className="grid grid-cols-4 border-b border-white/10 text-[10px]">
            {[
              { id: "template", label: "Template", icon: Palette },
              { id: "photos", label: "Foto", icon: Images },
              { id: "text", label: "Teks", icon: Type },
              { id: "caption", label: "Caption", icon: Hash },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setRailTab(t.id as typeof railTab)}
                  className={`py-2.5 flex flex-col items-center gap-1 transition-colors ${
                    railTab === t.id
                      ? "bg-[#31333A] text-white border-b-2 border-emerald-400"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  <Icon size={14} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            {/* TAB 1: TEMPLATE & BACKGROUND */}
            {railTab === "template" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-neutral-400 block">
                    Pilih Tata Letak ({filteredTemplates.length})
                  </span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {TEMPLATE_CATEGORY_TABS.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setTemplateCategory(cat.id)}
                      className={`px-2 py-0.5 rounded text-[10px] transition-colors ${
                        templateCategory === cat.id
                          ? "bg-[#475A34] text-white"
                          : "bg-white/10 text-neutral-300 hover:bg-white/20"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 max-h-[64vh] overflow-y-auto pr-1">
                  {filteredTemplates.map((tpl) => {
                    const thumbSlide = createSlideFromTemplate(
                      tpl.id,
                      assetUrls.slice(0, 9)
                    );
                    const isCurrent = templateType === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setTemplateType(tpl.id);
                          const nextSlide = createSlideFromTemplate(tpl.id, assetUrls);
                          updateActiveSlide(() => nextSlide);
                          setSelected(null);
                        }}
                        className={`p-1.5 rounded bg-[#31333A] hover:bg-[#3B3E47] border text-left space-y-1.5 transition-all ${
                          isCurrent
                            ? "border-emerald-400 ring-1 ring-emerald-400"
                            : "border-white/10 hover:border-emerald-400"
                        }`}
                      >
                        <div className="rounded-sm overflow-hidden border border-black/20">
                          <SlideMiniPreview slide={thumbSlide} format={format} />
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] truncate text-white font-medium">
                            {tpl.name}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: CLOUDINARY PHOTOS & MULTI-FILE DRAG-DROP UPLOAD (kept mounted for live progress across tabs) */}
            <div className={railTab === "photos" ? "space-y-3" : "hidden"}>
              <MultiPhotoDropzone
                ref={dropzoneRef}
                variant="dark"
                compact
                folder="public/18web"
                title="Tarik & Lepas Banyak Foto"
                subtitle="Otomatis masuk ke slot foto & Cloudinary"
                onFileUploaded={(asset) => {
                  handleUploadedPhotoReady(asset.secure_url);
                }}
                onBatchComplete={async (assets) => {
                  await onRefreshCloudinary();
                  showToast(
                    "success",
                    assets.length > 1
                      ? `${assets.length} foto selesai diupload & dipasang!`
                      : "Foto diupload & dipasang ke kanvas!"
                  );
                }}
                onError={(msg) => showToast("error", msg)}
              />

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const newId = `slot-${Date.now()}`;
                    updateActiveSlide((sl) => ({
                      ...sl,
                      slots: [
                        ...sl.slots,
                        {
                          id: newId,
                          x: 18,
                          y: 22,
                          width: 64,
                          height: 54,
                          url: assetUrls[0] || "",
                          objectPosX: 50,
                          objectPosY: 40,
                          zoom: 1,
                          borderRadius: 0,
                          shadow: true,
                        },
                      ],
                    }));
                    setSelected({ type: "slot", id: newId });
                  }}
                  className="w-full py-1.5 px-3 rounded border border-white/20 text-neutral-200 hover:bg-white/10 text-[11px] flex items-center justify-center gap-1.5"
                >
                  <Plus size={13} />
                  <span>Tambah Kotak Foto Custom</span>
                </button>

                {activeSlide && activeSlide.slots.length > 0 && (
                  <button
                    type="button"
                    onClick={handleAutoFillAllSlots}
                    className="w-full py-1.5 px-3 rounded border border-emerald-400/50 text-emerald-300 hover:bg-emerald-500/15 text-[11px] flex items-center justify-center gap-1.5"
                  >
                    <ImagePlus size={13} />
                    <span>Auto-Isi {activeSlide.slots.length} Kotak Foto</span>
                  </button>
                )}
              </div>

              <div className="relative">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={photoSearch}
                  onChange={(e) => setPhotoSearch(e.target.value)}
                  placeholder="Cari aset Cloudinary..."
                  className="w-full pl-8 pr-2.5 py-1.5 bg-[#18191B] border border-white/10 rounded text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-1.5 max-h-[40vh] overflow-y-auto pr-1">
                {filteredAssets.map((asset) => (
                  <button
                    key={asset.public_id}
                    type="button"
                    onClick={() => handleAssignPhotoToSlot(asset.secure_url)}
                    className="aspect-square rounded overflow-hidden border border-white/10 hover:border-emerald-400 relative group"
                    title="Klik untuk masukkan ke kotak foto"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset.secure_url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* TAB 3: TEXT & LOGO */}
            {railTab === "text" && (
              <div className="space-y-3">
                <span className="text-[10px] font-mono uppercase text-neutral-400 block">
                  Tambahkan Teks ke Kanvas IG
                </span>
                <button
                  type="button"
                  onClick={() => addTextLayer("ig-title")}
                  className="w-full text-left px-3 py-2.5 rounded bg-[#31333A] hover:bg-[#3B3E47] border border-white/10 font-extrabold text-sm tracking-tight text-white"
                >
                  + JUDUL BESAR FEED IG
                </button>
                <button
                  type="button"
                  onClick={() => addTextLayer("subtitle")}
                  className="w-full text-left px-3 py-2 rounded bg-[#31333A] hover:bg-[#3B3E47] border border-white/10 font-semibold text-xs text-white"
                >
                  + Tambahkan Subjudul
                </button>
                <button
                  type="button"
                  onClick={() => addTextLayer("body")}
                  className="w-full text-left px-3 py-2 rounded bg-[#31333A] hover:bg-[#3B3E47] border border-white/10 text-[11px] text-neutral-200"
                >
                  + Tambahkan Text Box Isi
                </button>

                <div className="pt-3 border-t border-white/10 space-y-2.5">
                  <span className="text-[10px] font-mono uppercase text-neutral-400 block">
                    Brand Watermark Logo
                  </span>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(activeSlide?.logo?.show)}
                      onChange={(e) =>
                        updateActiveSlide((sl) => ({
                          ...sl,
                          logo: { ...sl.logo, show: e.target.checked },
                        }))
                      }
                      className="accent-emerald-400"
                    />
                    <span>Tampilkan Logo Delapan Belas</span>
                  </label>
                </div>
              </div>
            )}

            {/* TAB 4: CAPTION & SCHEDULE */}
            {railTab === "caption" && (
              <div className="space-y-3.5">
                <div>
                  <label className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">
                    Jadwal Posting Instagram
                  </label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full bg-[#18191B] border border-white/10 px-2.5 py-1.5 rounded text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">
                    Caption Feed
                  </label>
                  <textarea
                    rows={5}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Tulis storytelling singkat momen ini..."
                    className="w-full bg-[#18191B] border border-white/10 px-2.5 py-2 rounded text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">
                    Hashtags
                  </label>
                  <textarea
                    rows={3}
                    value={hashtags}
                    onChange={(e) => setHashtags(e.target.value)}
                    className="w-full bg-[#18191B] border border-white/10 px-2.5 py-2 rounded text-xs text-white"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {IG_HASHTAG_PRESETS.map((hp) => (
                      <button
                        key={hp.label}
                        type="button"
                        onClick={() => setHashtags(hp.tags)}
                        className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px]"
                      >
                        + {hp.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(`${caption}\n\n${hashtags}`.trim());
                    showToast("success", "Caption & hashtag disalin!");
                  }}
                  className="w-full py-2 px-3 rounded bg-white/10 hover:bg-white/20 text-xs flex items-center justify-center gap-1.5"
                >
                  <Copy size={13} />
                  <span>Copy Caption &amp; Hashtags</span>
                </button>
              </div>
            )}
          </div>

          <div className="lg:hidden p-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => setMobileRailOpen(false)}
              className="w-full py-2 bg-white/10 rounded text-xs flex items-center justify-center gap-1"
            >
              <X size={13} />
              <span>Tutup Alat</span>
            </button>
          </div>
        </aside>

        {/* CENTER INTERACTIVE IG CANVAS (supports direct Canva-style photo drag & drop) */}
        <main
          onClick={() => setSelected(null)}
          onDragOver={(e) => {
            if (e.dataTransfer?.types?.includes("Files")) {
              e.preventDefault();
              e.dataTransfer.dropEffect = "copy";
              if (!stageDragOver) setStageDragOver(true);
            }
          }}
          onDragLeave={(e) => {
            if (e.currentTarget === e.target) setStageDragOver(false);
          }}
          onDrop={(e) => {
            if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
              e.preventDefault();
              e.stopPropagation();
              setStageDragOver(false);
              setRailTab("photos");
              setMobileRailOpen(true);
              dropzoneRef.current?.enqueueFiles(e.dataTransfer.files);
            }
          }}
          className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col items-center justify-between gap-4 relative"
        >
          {stageDragOver && (
            <div className="absolute inset-3 z-40 rounded border-2 border-dashed border-emerald-400 bg-emerald-950/75 backdrop-blur-sm flex flex-col items-center justify-center text-white pointer-events-none gap-2">
              <UploadCloud size={36} className="text-emerald-300" />
              <p className="text-sm font-medium">
                Lepaskan foto di sini untuk upload ke kanvas
              </p>
              <p className="text-xs text-emerald-200/80">
                Mendukung banyak foto sekaligus dengan progress tiap foto
              </p>
            </div>
          )}
          <div className="flex-1 flex items-center justify-center w-full">
            <div
              ref={stageRef}
              onClick={(e) => {
                if (e.target === e.currentTarget) setSelected(null);
              }}
              style={{
                width: `${previewScaleWidth}px`,
                aspectRatio: dims.ratioCss,
                backgroundColor: activeSlide?.bgColor || "#FFFFFF",
              }}
              className="relative shadow-[0_14px_42px_rgba(0,0,0,0.28)] overflow-hidden shrink-0"
            >
              {/* Photo Slots */}
              {(activeSlide?.slots || []).map((slot) => {
                const isSel = selected?.type === "slot" && selected.id === slot.id;
                return (
                  <div
                    key={slot.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected({ type: "slot", id: slot.id });
                    }}
                    style={{
                      position: "absolute",
                      left: `${slot.x}%`,
                      top: `${slot.y}%`,
                      width: `${slot.width}%`,
                      height: `${slot.height}%`,
                      borderRadius: slot.borderRadius ? `${slot.borderRadius}px` : undefined,
                      boxShadow: slot.shadow ? "0 8px 24px rgba(0,0,0,0.22)" : undefined,
                    }}
                    className={`overflow-hidden cursor-pointer bg-neutral-200 transition-all ${
                      isSel
                        ? "ring-2 ring-emerald-500 z-10"
                        : "hover:ring-1 hover:ring-dashed hover:ring-emerald-500/80"
                    }`}
                  >
                    {slot.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={slot.url}
                        alt=""
                        style={{
                          objectPosition: `${slot.objectPosX ?? 50}% ${slot.objectPosY ?? 50}%`,
                          transform:
                            slot.zoom && slot.zoom > 1 ? `scale(${slot.zoom})` : undefined,
                        }}
                        className="w-full h-full object-cover select-none pointer-events-none"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-neutral-500 text-[10px] gap-1 p-2 text-center">
                        <ImagePlus size={16} />
                        <span>Klik untuk pilih foto</span>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Draggable & Inline-Editable Text Layers */}
              {(activeSlide?.texts || []).map((layer) => {
                const isSel = selected?.type === "text" && selected.id === layer.id;
                return (
                  <div
                    key={layer.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected({ type: "text", id: layer.id });
                    }}
                    style={{
                      position: "absolute",
                      left: `${layer.x}%`,
                      top: `${layer.y}%`,
                      width: `${layer.width}%`,
                      backgroundColor:
                        layer.bgColor && layer.bgColor !== "transparent"
                          ? layer.bgColor
                          : undefined,
                    }}
                    className={`group rounded-[2px] ${
                      isSel
                        ? "ring-2 ring-[#3f72b5] z-20"
                        : "hover:ring-1 hover:ring-dashed hover:ring-[#3f72b5]/70 z-10"
                    }`}
                  >
                    {/* Drag Handle */}
                    <div
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setSelected({ type: "text", id: layer.id });
                        dragRef.current = {
                          target: "text",
                          id: layer.id,
                          mode: "move",
                          startX: e.clientX,
                          startY: e.clientY,
                          origX: layer.x,
                          origY: layer.y,
                          origW: layer.width,
                        };
                      }}
                      className={`${
                        isSel ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      } absolute -top-5 left-0 inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#3f72b5] text-white text-[9px] rounded-t cursor-grab active:cursor-grabbing`}
                    >
                      <GripHorizontal size={10} />
                      <span>Geser</span>
                    </div>

                    {/* Width Resize Handle */}
                    <div
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setSelected({ type: "text", id: layer.id });
                        dragRef.current = {
                          target: "text",
                          id: layer.id,
                          mode: "resize",
                          startX: e.clientX,
                          startY: e.clientY,
                          origX: layer.x,
                          origY: layer.y,
                          origW: layer.width,
                        };
                      }}
                      className={`${
                        isSel ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      } absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-5 bg-white border border-[#3f72b5] rounded-full cursor-ew-resize`}
                    />

                    <textarea
                      rows={Math.max(1, layer.text.split("\n").length)}
                      value={layer.text}
                      onFocus={() => setSelected({ type: "text", id: layer.id })}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateActiveSlide((sl) => ({
                          ...sl,
                          texts: sl.texts.map((t) =>
                            t.id === layer.id ? { ...t, text: val } : t
                          ),
                        }));
                      }}
                      style={{
                        fontFamily: getCssFont(layer.fontFamily),
                        fontSize: `${Number((layer.fontSize * fontScale).toFixed(2))}px`,
                        lineHeight: layer.lineHeight,
                        letterSpacing: `${layer.letterSpacing}em`,
                        fontWeight: layer.bold ? 800 : 400,
                        fontStyle: layer.italic ? "italic" : "normal",
                        textTransform: layer.uppercase ? "uppercase" : "none",
                        textAlign: layer.align || "left",
                        color: layer.color,
                      }}
                      className="w-full resize-none bg-transparent border-none outline-none overflow-hidden"
                    />
                  </div>
                );
              })}

              {/* Draggable Logo Badge */}
              {activeSlide?.logo?.show && (
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected({ type: "logo" });
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setSelected({ type: "logo" });
                    dragRef.current = {
                      target: "logo",
                      mode: "move",
                      startX: e.clientX,
                      startY: e.clientY,
                      origX: activeSlide.logo.x,
                      origY: activeSlide.logo.y,
                      origW: activeSlide.logo.width,
                    };
                  }}
                  style={{
                    position: "absolute",
                    left: `${activeSlide.logo.x}%`,
                    top: `${activeSlide.logo.y}%`,
                    width: `${activeSlide.logo.width}%`,
                  }}
                  className={`cursor-grab active:cursor-grabbing rounded-[2px] p-0.5 ${
                    selected?.type === "logo"
                      ? "ring-2 ring-[#3f72b5] z-30"
                      : "hover:ring-1 hover:ring-dashed hover:ring-[#3f72b5]/70 z-20"
                  }`}
                >
                  <Image
                    src="/logo.png"
                    alt="Delapan Belas"
                    width={180}
                    height={90}
                    unoptimized
                    style={{ filter: getLogoFilterCss(activeSlide.logo.tone) }}
                    className="w-full h-auto object-contain select-none pointer-events-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* BOTTOM CAROUSEL SLIDES BAR */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#1E2025] border border-black/10 dark:border-white/10 px-3 py-2 rounded-sm flex items-center gap-2 overflow-x-auto max-w-full"
          >
            {slides.map((sl, idx) => (
              <div key={sl.id} className="relative group shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSlideIdx(idx);
                    setSelected(null);
                  }}
                  className={`w-12 rounded-sm overflow-hidden border-2 transition-all ${
                    activeSlideIdx === idx
                      ? "border-[#475A34] ring-1 ring-[#475A34]"
                      : "border-black/10 opacity-75 hover:opacity-100"
                  }`}
                >
                  <SlideMiniPreview slide={sl} format={format} />
                </button>
                {slides.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSlides((prev) => prev.filter((_, i) => i !== idx));
                      setActiveSlideIdx(Math.max(0, activeSlideIdx - 1));
                    }}
                    className="opacity-0 group-hover:opacity-100 absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-600 text-white rounded-full flex items-center justify-center text-[9px]"
                  >
                    <X size={10} />
                  </button>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={() => {
                const next = createSlideFromTemplate("framed-single", assetUrls);
                setSlides((prev) => [...prev, next]);
                setActiveSlideIdx(slides.length);
              }}
              className="px-3 py-2 border border-dashed border-black/20 dark:border-white/20 hover:border-[#475A34] rounded-sm text-xs flex items-center gap-1 shrink-0"
            >
              <Plus size={13} />
              <span>Slide Carousel</span>
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
