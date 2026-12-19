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
  GripHorizontal,
  Italic,
  Layers,
  Minus,
  PackagePlus,
  Palette,
  PanelLeft,
  Plus,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Square,
  Stamp,
  Trash2,
  Type,
  Underline,
  X,
} from "lucide-react";
import {
  CanvasElement,
  Inquiry,
  Invoice,
  InvoiceDesignConfig,
  InvoiceFontFamily,
  InvoiceItem,
  InvoiceStatus,
  InvoiceTextStyle,
  Service,
  WebsiteSettings,
} from "@/lib/types";
import {
  buildTextStyleCss,
  DEFAULT_COMPANY_INFO,
  formatDateSlash,
  formatNumberId,
  formatRpId,
  generateInvoiceRefNumber,
  getCssFontFamily,
  INVOICE_FONT_OPTIONS,
  terbilangRupiah,
} from "@/lib/invoiceFormat";
import { exportInvoiceToPdf } from "@/lib/printInvoice";
import DelapanBelasOfficialStamp, {
  buildOfficialStampSvgString,
} from "./DelapanBelasOfficialStamp";

interface CanvaInvoiceDesignerProps {
  open: boolean;
  editingInvoice: Invoice | null;
  draftFromLead: Inquiry | null;
  nextInvoiceNumber: string;
  existingInvoices?: Invoice[];
  inquiries: Inquiry[];
  services: Service[];
  settings: WebsiteSettings | null;
  onClose: () => void;
  onSaved: (saved: Invoice) => Promise<void> | void;
  showToast: (type: "success" | "error", message: string) => void;
}

const COLOR_SWATCHES = [
  "#111111",
  "#3f72b5",
  "#005343",
  "#444444",
  "#9c7a4c",
  "#b91c1c",
];

const BG_SWATCHES = [
  { label: "Transparan", value: "transparent" },
  { label: "Abu Lembut", value: "#f3f4f6" },
  { label: "Krem Studio", value: "#faf8f3" },
  { label: "Biru Lembut", value: "#eff6ff" },
  { label: "Hijau Lembut", value: "#ecfdf5" },
];

const todayIso = () => new Date().toISOString().split("T")[0];
const plusDaysIso = (days: number) =>
  new Date(Date.now() + days * 86400000).toISOString().split("T")[0];

const parseDefaultServicePrice = (priceText?: string): number => {
  if (!priceText) return 1500000;
  const digits = priceText.replace(/[^0-9]/g, "");
  const num = Number.parseInt(digits, 10);
  return Number.isFinite(num) && num > 0 ? num : 1500000;
};

type SelectedTarget =
  | { type: "field"; key: string; label: string }
  | { type: "element"; id: string }
  | null;

function CanvasEditableText({
  value,
  onChange,
  onFocusField,
  placeholder,
  className = "",
  style,
  align = "left",
  singleLine = false,
}: {
  value: string;
  onChange: (val: string) => void;
  onFocusField?: () => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  align?: "left" | "center" | "right";
  singleLine?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value, style?.fontSize, style?.fontFamily]);

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      placeholder={placeholder}
      onFocus={onFocusField}
      onClick={(e) => {
        e.stopPropagation();
        onFocusField?.();
      }}
      onChange={(e) => {
        const next = singleLine ? e.target.value.replace(/\n/g, "") : e.target.value;
        onChange(next);
      }}
      onKeyDown={(e) => {
        if (singleLine && e.key === "Enter") {
          e.preventDefault();
          (e.currentTarget as HTMLTextAreaElement).blur();
        }
      }}
      style={{ textAlign: align, ...style }}
      className={`w-full resize-none overflow-hidden bg-transparent border-none outline-none rounded-[2px] px-1 -mx-1 py-0.5 transition-all hover:ring-1 hover:ring-dashed hover:ring-[#3f72b5]/70 focus:ring-2 focus:ring-[#3f72b5] focus:bg-[#3f72b5]/[0.03] placeholder:text-black/30 ${className}`}
    />
  );
}

function CanvasPriceInput({
  value,
  onChange,
  onFocusField,
  className = "",
  style,
}: {
  value: number;
  onChange: (val: number) => void;
  onFocusField?: () => void;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(String(value || 0));

  useEffect(() => {
    if (!focused) setDraft(String(value || 0));
  }, [value, focused]);

  if (!focused) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onFocusField?.();
          setDraft(String(value || 0));
          setFocused(true);
        }}
        style={style}
        className={`w-full text-right tabular-nums rounded-[2px] px-1 -mx-1 py-0.5 transition-all hover:ring-1 hover:ring-dashed hover:ring-[#3f72b5]/70 cursor-text ${className}`}
        title="Klik untuk ubah nominal harga"
      >
        {formatNumberId(value)}
      </button>
    );
  }

  return (
    <input
      autoFocus
      type="number"
      min={0}
      step={25000}
      value={draft}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => {
        setDraft(e.target.value);
        onChange(Math.max(0, Number(e.target.value) || 0));
      }}
      onBlur={() => setFocused(false)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === "Escape") {
          setFocused(false);
        }
      }}
      style={style}
      className={`w-full text-right tabular-nums bg-white outline-none ring-2 ring-[#3f72b5] rounded-[2px] px-1 -mx-1 py-0.5 ${className}`}
    />
  );
}

function CanvasDateInline({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <input
        autoFocus
        type="date"
        value={value}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          if (e.target.value) onChange(e.target.value);
        }}
        onBlur={() => setEditing(false)}
        className="bg-white text-[#111111] text-[11px] outline-none ring-2 ring-[#3f72b5] rounded-[2px] px-1 py-0.5"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setEditing(true);
      }}
      className="text-right hover:ring-1 hover:ring-dashed hover:ring-[#3f72b5]/70 rounded-[2px] px-1 -mx-1 py-0.5 cursor-pointer"
      title="Klik untuk ubah tanggal"
    >
      {formatDateSlash(value)}
    </button>
  );
}

export default function CanvaInvoiceDesigner({
  open,
  editingInvoice,
  draftFromLead,
  nextInvoiceNumber,
  existingInvoices = [],
  inquiries,
  services,
  settings,
  onClose,
  onSaved,
  showToast,
}: CanvaInvoiceDesignerProps) {
  const [railTab, setRailTab] = useState<"text" | "theme" | "content" | "options">("text");
  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [crmSearch, setCrmSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [autoCreateJobOnSave, setAutoCreateJobOnSave] = useState(true);
  const [zoom, setZoom] = useState<number>(100);
  const [selected, setSelected] = useState<SelectedTarget>(null);

  const canvasRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    id: string;
    mode: "move" | "resize";
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origWidth: number;
  } | null>(null);

  // Design config state (persisted into Invoice.design!)
  const [design, setDesign] = useState<InvoiceDesignConfig>({
    fontFamily: "sans",
    accentColor: "#3f72b5",
    tableHeaderBg: "#283039",
    logoTone: "forest",
    showSignatureStamp: true,
    showRoundStamp: true,
    roundStampColor: "#1d4ed8",
    showBankOnCanvas: false,
    showNotesOnCanvas: false,
    companyDomain: settings?.domain || DEFAULT_COMPANY_INFO.domain,
    companyAddress: DEFAULT_COMPANY_INFO.address,
    companyPhone: DEFAULT_COMPANY_INFO.phone,
    companyEmail: DEFAULT_COMPANY_INFO.email,
    signerName: DEFAULT_COMPANY_INFO.signerName,
    signerRole: DEFAULT_COMPANY_INFO.signerRole,
    fieldStyles: {},
    elements: [],
  });

  const [form, setForm] = useState({
    invoiceNumber: nextInvoiceNumber,
    inquiryId: "",
    clientName: "Nama Klien / Perusahaan",
    clientEmail: "",
    clientWhatsapp: "",
    clientAddress: "Alamat Klien",
    serviceName: services[0]?.name || "Paket Dokumentasi Family Gathering",
    eventDate: "",
    issueDate: todayIso(),
    dueDate: plusDaysIso(8),
    items: [
      {
        id: `item-${Date.now()}`,
        title: "Paket Dokumentasi Family Gathering",
        description: "Paket Fotografi & Videography + Editing",
        qty: 1,
        unitPrice: 3500000,
      },
    ] as InvoiceItem[],
    discount: 0,
    taxPercent: 0,
    paidAmount: 0,
    status: "sent" as InvoiceStatus,
    paymentMethod: `Transfer ${settings?.bankName || "Bank"}`,
    notes: "",
  });

  // Load initial state when opening
  useEffect(() => {
    if (!open) return;
    setSelected(null);

    const baseDesign: InvoiceDesignConfig = {
      fontFamily: "sans",
      accentColor: "#3f72b5",
      tableHeaderBg: "#283039",
      logoTone: "forest",
      showSignatureStamp: true,
      showRoundStamp: true,
      roundStampColor: "#1d4ed8",
      showBankOnCanvas: false,
      showNotesOnCanvas: false,
      companyDomain: settings?.domain || DEFAULT_COMPANY_INFO.domain,
      companyAddress: DEFAULT_COMPANY_INFO.address,
      companyPhone: DEFAULT_COMPANY_INFO.phone,
      companyEmail: DEFAULT_COMPANY_INFO.email,
      signerName: DEFAULT_COMPANY_INFO.signerName,
      signerRole: DEFAULT_COMPANY_INFO.signerRole,
      fieldStyles: {},
      elements: [],
    };

    if (editingInvoice) {
      setDesign({
        ...baseDesign,
        ...(editingInvoice.design || {}),
        showNotesOnCanvas:
          editingInvoice.design?.showNotesOnCanvas ?? Boolean(editingInvoice.notes),
      });
      setForm({
        invoiceNumber: editingInvoice.invoiceNumber,
        inquiryId: editingInvoice.inquiryId || "",
        clientName: editingInvoice.clientName,
        clientEmail: editingInvoice.clientEmail || "",
        clientWhatsapp: editingInvoice.clientWhatsapp || "",
        clientAddress: editingInvoice.clientAddress || "",
        serviceName: editingInvoice.serviceName,
        eventDate: editingInvoice.eventDate || "",
        issueDate: editingInvoice.issueDate,
        dueDate: editingInvoice.dueDate,
        items:
          editingInvoice.items.length > 0
            ? editingInvoice.items
            : [
                {
                  id: `item-${Date.now()}`,
                  title: editingInvoice.serviceName,
                  description: "",
                  qty: 1,
                  unitPrice: editingInvoice.total,
                },
              ],
        discount: editingInvoice.discount,
        taxPercent: editingInvoice.taxPercent,
        paidAmount: editingInvoice.paidAmount,
        status: editingInvoice.status,
        paymentMethod: editingInvoice.paymentMethod || "Transfer Bank",
        notes: editingInvoice.notes || "",
      });
      return;
    }

    if (draftFromLead) {
      const matchedSrv = services.find((s) =>
        s.name.toLowerCase().includes(draftFromLead.service.toLowerCase())
      );
      const defaultPrice =
        draftFromLead.estimatedValue && draftFromLead.estimatedValue > 0
          ? draftFromLead.estimatedValue
          : parseDefaultServicePrice(matchedSrv?.price);

      const issueToday = todayIso();
      const autoRef =
        existingInvoices.length > 0
          ? generateInvoiceRefNumber(
              existingInvoices.map((inv) => inv.invoiceNumber),
              issueToday
            )
          : nextInvoiceNumber;

      setDesign(baseDesign);
      setForm({
        invoiceNumber: autoRef,
        inquiryId: draftFromLead.id,
        clientName: draftFromLead.name,
        clientEmail: draftFromLead.email || "",
        clientWhatsapp: draftFromLead.whatsapp || "",
        clientAddress: draftFromLead.eventLocation || "Karawang, Indonesia",
        serviceName: draftFromLead.service,
        eventDate: draftFromLead.eventDate || "",
        issueDate: issueToday,
        dueDate: plusDaysIso(7),
        items: [
          {
            id: `item-${Date.now()}`,
            title: draftFromLead.service,
            description: matchedSrv?.tagline || "Dokumentasi Delapan Belas Studio",
            qty: 1,
            unitPrice: defaultPrice,
          },
        ],
        discount: 0,
        taxPercent: 0,
        paidAmount: 0,
        status: "sent",
        paymentMethod: `Transfer ${settings?.bankName || "Bank"}`,
        notes: "",
      });
      return;
    }

    const issueToday = todayIso();
    const autoRef =
      existingInvoices.length > 0
        ? generateInvoiceRefNumber(
            existingInvoices.map((inv) => inv.invoiceNumber),
            issueToday
          )
        : nextInvoiceNumber;

    setDesign(baseDesign);
    setForm({
      invoiceNumber: autoRef,
      inquiryId: "",
      clientName: "Nama Klien / Perusahaan",
      clientEmail: "",
      clientWhatsapp: "",
      clientAddress: "Alamat Klien",
      serviceName: services[0]?.name || "Paket Dokumentasi Family Gathering",
      eventDate: issueToday,
      issueDate: issueToday,
      dueDate: plusDaysIso(8),
      items: [
        {
          id: `item-${Date.now()}`,
          title: services[0]?.name || "Paket Dokumentasi Family Gathering",
          description:
            services[0]?.tagline || "Paket Fotografi & Videography + Editing",
          qty: 1,
          unitPrice: parseDefaultServicePrice(services[0]?.price),
        },
      ],
      discount: 0,
      taxPercent: 0,
      paidAmount: 0,
      status: "sent",
      paymentMethod: `Transfer ${settings?.bankName || "Bank"}`,
      notes: "",
    });
  }, [open, editingInvoice, draftFromLead, nextInvoiceNumber, services, settings]);

  // Global pointer drag/resize handlers for free-form Canvas Elements
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const st = dragStateRef.current;
      if (!st) return;
      const scale = zoom / 100;
      const dx = (e.clientX - st.startX) / scale;
      const dy = (e.clientY - st.startY) / scale;

      setDesign((prev) => ({
        ...prev,
        elements: (prev.elements || []).map((el) => {
          if (el.id !== st.id) return el;
          if (st.mode === "move") {
            return {
              ...el,
              x: Math.max(8, Math.min(760 - el.width, Math.round(st.origX + dx))),
              y: Math.max(8, Math.min(990, Math.round(st.origY + dy))),
            };
          }
          return {
            ...el,
            width: Math.max(90, Math.min(740 - el.x, Math.round(st.origWidth + dx))),
          };
        }),
      }));
    };

    const onUp = () => {
      dragStateRef.current = null;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [zoom]);

  const liveTotals = useMemo(() => {
    const subtotal = form.items.reduce(
      (s, it) =>
        s +
        Math.max(0, Number(it.qty) || 0) * Math.max(0, Number(it.unitPrice) || 0),
      0
    );
    const discount = Math.max(0, Math.min(subtotal, Number(form.discount) || 0));
    const afterDisc = subtotal - discount;
    const taxAmount = Math.round(
      (afterDisc * Math.max(0, Number(form.taxPercent) || 0)) / 100
    );
    const total = Math.max(0, afterDisc + taxAmount);
    const paid = Math.max(0, Number(form.paidAmount) || 0);
    const remaining = Math.max(0, total - paid);
    return { subtotal, discount, taxAmount, total, paid, remaining };
  }, [form.items, form.discount, form.taxPercent, form.paidAmount]);

  const filteredCrmClients = useMemo(() => {
    const q = crmSearch.trim().toLowerCase();
    if (!q) return inquiries;
    return inquiries.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.service.toLowerCase().includes(q) ||
        (i.eventLocation || "").toLowerCase().includes(q)
    );
  }, [inquiries, crmSearch]);

  if (!open) return null;

  const accentColor = design.accentColor || "#3f72b5";
  const tableHeaderBg = design.tableHeaderBg || "#283039";
  const elements = design.elements || [];
  const fieldStyles = design.fieldStyles || {};

  // Active text style target helpers
  const activeElement =
    selected?.type === "element"
      ? elements.find((el) => el.id === selected.id) || null
      : null;

  const activeFieldStyle: InvoiceTextStyle =
    selected?.type === "field"
      ? fieldStyles[selected.key] || {}
      : activeElement
      ? {
          fontFamily: activeElement.fontFamily,
          fontSize: activeElement.fontSize,
          bold: activeElement.bold,
          italic: activeElement.italic,
          underline: activeElement.underline,
          align: activeElement.align,
          color: activeElement.color,
        }
      : { fontFamily: design.fontFamily || "sans" };

  const patchActiveTextStyle = (patch: Partial<InvoiceTextStyle>) => {
    if (selected?.type === "element") {
      setDesign((prev) => ({
        ...prev,
        elements: (prev.elements || []).map((el) =>
          el.id === selected.id ? { ...el, ...patch } : el
        ),
      }));
    } else if (selected?.type === "field") {
      setDesign((prev) => ({
        ...prev,
        fieldStyles: {
          ...(prev.fieldStyles || {}),
          [selected.key]: {
            ...(prev.fieldStyles?.[selected.key] || {}),
            ...patch,
          },
        },
      }));
    } else if (patch.fontFamily) {
      setDesign((prev) => ({ ...prev, fontFamily: patch.fontFamily }));
    }
  };

  const patchActiveElement = (patch: Partial<CanvasElement>) => {
    if (selected?.type !== "element") return;
    setDesign((prev) => ({
      ...prev,
      elements: (prev.elements || []).map((el) =>
        el.id === selected.id ? { ...el, ...patch } : el
      ),
    }));
  };

  const addCanvasElement = (preset: "heading" | "subheading" | "body" | "box" | "stamp" | "round_stamp" | "divider") => {
    const id = `el-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const offset = (elements.length % 4) * 24;
    let newEl: CanvasElement;

    if (preset === "heading") {
      newEl = {
        id,
        kind: "textbox",
        x: 48,
        y: 340 + offset,
        width: 300,
        text: "Tambahkan Judul Text Box",
        fontFamily: design.fontFamily || "sans",
        fontSize: 20,
        bold: true,
        color: accentColor,
        bgColor: "transparent",
      };
    } else if (preset === "subheading") {
      newEl = {
        id,
        kind: "textbox",
        x: 48,
        y: 380 + offset,
        width: 280,
        text: "Subjudul / Keterangan Tambahan",
        fontFamily: design.fontFamily || "sans",
        fontSize: 14,
        bold: true,
        color: "#111111",
        bgColor: "transparent",
      };
    } else if (preset === "body") {
      newEl = {
        id,
        kind: "textbox",
        x: 48,
        y: 740 + offset,
        width: 340,
        text: "Tulis catatan khusus, rincian bonus, atau instruksi untuk klien di sini.",
        fontFamily: design.fontFamily || "sans",
        fontSize: 11,
        bold: false,
        color: "#333333",
        bgColor: "transparent",
      };
    } else if (preset === "box") {
      newEl = {
        id,
        kind: "box",
        x: 48,
        y: 730 + offset,
        width: 340,
        text: "Informasi Penting:\nSilakan konfirmasi transfer melalui WhatsApp studio kami.",
        fontFamily: design.fontFamily || "sans",
        fontSize: 11,
        bold: false,
        color: "#111111",
        bgColor: "#f3f4f6",
        borderColor: "#d1d5db",
      };
    } else if (preset === "stamp") {
      newEl = {
        id,
        kind: "stamp",
        x: 520,
        y: 730 + offset,
        width: 150,
        text: "LUNAS",
        fontFamily: "display",
        fontSize: 18,
        bold: true,
        align: "center",
        color: "#dc2626",
        borderColor: "#dc2626",
        bgColor: "transparent",
        rotation: -8,
      };
    } else if (preset === "round_stamp") {
      newEl = {
        id,
        kind: "round_stamp",
        x: 470,
        y: 790 + offset,
        width: 120,
        text: "DELAPAN BELAS",
        color: design.roundStampColor || "#1d4ed8",
        rotation: -10,
      };
    } else {
      newEl = {
        id,
        kind: "divider",
        x: 48,
        y: 710 + offset,
        width: 680,
        text: "",
        borderColor: "#111111",
      };
    }

    setDesign((prev) => ({
      ...prev,
      elements: [...(prev.elements || []), newEl],
    }));
    setSelected({ type: "element", id });
    setMobileRailOpen(false);
  };

  const removeElement = (id: string) => {
    setDesign((prev) => ({
      ...prev,
      elements: (prev.elements || []).filter((el) => el.id !== id),
    }));
    if (selected?.type === "element" && selected.id === id) setSelected(null);
  };

  const duplicateElement = (el: CanvasElement) => {
    const id = `el-${Date.now()}`;
    const copy: CanvasElement = { ...el, id, x: el.x + 18, y: el.y + 18 };
    setDesign((prev) => ({
      ...prev,
      elements: [...(prev.elements || []), copy],
    }));
    setSelected({ type: "element", id });
  };

  const handleDownloadOfficialStamp = (format: "png" | "svg") => {
    const color = design.roundStampColor || "#1d4ed8";
    const svgStr = buildOfficialStampSvgString({ color, size: 1000 });

    if (format === "svg") {
      const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "stempel-resmi-delapanbelas.svg";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("success", "Stempel SVG berhasil diunduh.");
      return;
    }

    const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1000;
      canvas.height = 1000;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, 1000, 1000);
        ctx.drawImage(img, 0, 0, 1000, 1000);
        canvas.toBlob((pngBlob) => {
          URL.revokeObjectURL(url);
          if (!pngBlob) return;
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement("a");
          a.href = pngUrl;
          a.download = "stempel-resmi-delapanbelas.png";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(pngUrl);
          showToast("success", "Stempel PNG transparan (1000px) berhasil diunduh!");
        }, "image/png");
      }
    };
    img.src = url;
  };

  const applyPdfSamplePreset = () => {
    setDesign((prev) => ({
      ...prev,
      fontFamily: "sans",
      accentColor: "#3f72b5",
      tableHeaderBg: "#283039",
      logoTone: "forest",
      companyDomain: "delapanbelas.pro",
      companyAddress: "Jl. Pd. Cikampek, E7 no 23",
      companyPhone: "087889642204",
      companyEmail: "delapnbelas@gmail.com",
      signerName: "Delapanbelas.Pro",
      signerRole: "Finance Dept",
    }));
    setForm((prev) => ({
      ...prev,
      clientName: "PT. Inspira Global Karya",
      clientAddress: "Jl. Jend. Sudirman Kav. 52-53 Lot 9 Jakarta, Jakarta, Indonesia 12190",
      serviceName: "Paket Dokumentasi Family Gathering",
      items: [
        {
          id: `item-${Date.now()}`,
          title: "Paket Dokumentasi Family Gathering",
          description: "Paket Fotografi & Videography (edit durasi 5 menit) + Drone Shoot",
          qty: 1,
          unitPrice: 3500000,
        },
      ],
      discount: 0,
      taxPercent: 0,
      paidAmount: 0,
    }));
    showToast("success", "Preset contoh PDF dimuat ke kanvas!");
  };

  const applyCrmClientToCanvas = (inq: Inquiry) => {
    const matchedSrv = services.find((s) =>
      s.name.toLowerCase().includes(inq.service.toLowerCase())
    );
    const estPrice =
      inq.estimatedValue && inq.estimatedValue > 0
        ? inq.estimatedValue
        : parseDefaultServicePrice(matchedSrv?.price);

    setForm((prev) => ({
      ...prev,
      inquiryId: inq.id,
      clientName: inq.name,
      clientEmail: inq.email || "",
      clientWhatsapp: inq.whatsapp || "",
      clientAddress: inq.eventLocation || prev.clientAddress,
      serviceName: inq.service,
      eventDate: inq.eventDate || prev.eventDate,
      items: [
        {
          id: `item-${Date.now()}`,
          title: inq.service,
          description: matchedSrv?.tagline || "Dokumentasi Delapan Belas Studio",
          qty: 1,
          unitPrice: estPrice,
        },
      ],
    }));
    setMobileRailOpen(false);
    showToast("success", `Data klien "${inq.name}" dipasang ke kanvas.`);
  };

  const addItemRow = (srv?: Service) => {
    setForm((prev) => ({
      ...prev,
      serviceName: prev.serviceName || srv?.name || "Layanan Studio",
      items: [
        ...prev.items,
        {
          id: `item-${Date.now()}-${prev.items.length}`,
          title: srv ? srv.name : "Item Layanan Tambahan",
          description: srv ? srv.tagline : "Keterangan detail layanan",
          qty: 1,
          unitPrice: srv ? parseDefaultServicePrice(srv.price) : 500000,
        },
      ],
    }));
  };

  const duplicateItemRow = (idx: number) => {
    const src = form.items[idx];
    if (!src) return;
    const copy: InvoiceItem = {
      ...src,
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    const next = [...form.items];
    next.splice(idx + 1, 0, copy);
    setForm({ ...form, items: next });
  };

  const handleSave = async () => {
    if (!form.clientName.trim()) {
      showToast("error", "Klik bagian 'Tagihan Kepada' di kanvas untuk mengisi nama klien.");
      return;
    }
    if (form.items.length === 0) {
      showToast("error", "Minimal harus ada 1 baris produk pada tabel invoice.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        serviceName: form.items[0]?.title || form.serviceName || "Layanan Studio",
        inquiryId: form.inquiryId || undefined,
        items: form.items.map((it) => ({
          ...it,
          title: it.title.trim() || "Layanan Studio",
          qty: Math.max(1, Number(it.qty) || 1),
          unitPrice: Math.max(0, Number(it.unitPrice) || 0),
        })),
        discount: Math.max(0, Number(form.discount) || 0),
        taxPercent: Math.max(0, Number(form.taxPercent) || 0),
        paidAmount: Math.max(0, Number(form.paidAmount) || 0),
        design,
      };

      const res = await fetch("/api/invoices", {
        method: editingInvoice ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingInvoice ? { id: editingInvoice.id, ...payload } : payload
        ),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (!editingInvoice && autoCreateJobOnSave) {
          await fetch("/api/jobs/sync-invoices", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ invoiceId: data.data.id }),
          }).catch(() => {});
        }
        showToast(
          "success",
          editingInvoice
            ? `Invoice ${data.data.invoiceNumber} disimpan.`
            : `Invoice ${data.data.invoiceNumber} berhasil dibuat!`
        );
        await onSaved(data.data);
      } else {
        showToast("error", data.error || "Gagal menyimpan invoice.");
      }
    } catch (err) {
      showToast("error", (err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const logoFilter =
    design.logoTone === "dark"
      ? "brightness(0)"
      : "brightness(0) saturate(100%) invert(18%) sepia(28%) saturate(900%) hue-rotate(62deg) brightness(92%) contrast(95%)";

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#e6e9ef] dark:bg-[#121316] invoice-modal-backdrop">
      {/* 1. CANVA DARK STUDIO TOP BAR */}
      <header className="no-print bg-[#18191B] text-white px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs transition-colors"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Kembali</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileRailOpen((v) => !v)}
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs"
          >
            <PanelLeft size={14} />
            <span>Desain &amp; Teks</span>
          </button>

          <div className="hidden md:flex items-center gap-2 pl-1">
            <Sparkles size={14} className="text-emerald-400" />
            <span className="text-xs font-medium">Canva Invoice Studio</span>
            <span className="text-[11px] font-mono text-white/60">
              • {form.invoiceNumber}
            </span>
          </div>

          <select
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as InvoiceStatus })
            }
            className="bg-white/10 border border-white/15 text-white text-xs px-2.5 py-1 rounded outline-none"
          >
            <option value="draft" className="text-black">Status: Draft</option>
            <option value="sent" className="text-black">Status: Terkirim</option>
            <option value="partial_paid" className="text-black">Status: DP / Cicilan</option>
            <option value="paid" className="text-black">Status: Lunas</option>
            <option value="overdue" className="text-black">Status: Jatuh Tempo</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 text-[11px] cursor-pointer">
            <Calendar size={12} className="text-emerald-400" />
            <span className="text-white/75">Acara:</span>
            <input
              type="date"
              value={form.eventDate}
              onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
              className="bg-transparent text-white text-[11px] outline-none w-[112px]"
            />
          </label>

          {!editingInvoice && (
            <label className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 text-[11px] cursor-pointer">
              <input
                type="checkbox"
                checked={autoCreateJobOnSave}
                onChange={(e) => setAutoCreateJobOnSave(e.target.checked)}
                className="accent-emerald-400"
              />
              <span>Auto-Job</span>
            </label>
          )}

          <button
            type="button"
            onClick={() =>
              exportInvoiceToPdf(
                canvasRef.current,
                `${form.invoiceNumber} - ${form.clientName}`
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs transition-colors"
          >
            <Printer size={14} />
            <span className="hidden sm:inline">Export PDF</span>
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#005343] hover:bg-[#0d705c] text-white text-xs font-medium transition-colors disabled:opacity-60"
          >
            <Check size={14} />
            <span>{submitting ? "Menyimpan..." : "Simpan Invoice"}</span>
          </button>
        </div>
      </header>

      {/* 2. CANVA CONTEXT TEXT & ELEMENT FORMATTING RIBBON */}
      <div className="no-print bg-white dark:bg-[#1E2025] border-b border-black/10 dark:border-white/10 px-3 sm:px-5 py-1.5 flex flex-wrap items-center gap-2 text-xs text-noir-800 dark:text-neutral-200 shrink-0">
        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-black/5 dark:bg-white/10 text-noir-600 dark:text-neutral-300">
          {selected?.type === "element"
            ? `Elemen: ${activeElement?.kind === "stamp" ? "Stempel" : activeElement?.kind === "divider" ? "Garis" : "Text Box"}`
            : selected?.type === "field"
            ? `Teks: ${selected.label}`
            : "Font Global Invoice"}
        </span>

        {/* Font Family Picker */}
        <select
          value={activeFieldStyle.fontFamily || design.fontFamily || "sans"}
          onChange={(e) =>
            patchActiveTextStyle({ fontFamily: e.target.value as InvoiceFontFamily })
          }
          aria-label="Model Huruf"
          className="bg-offwhite-alt dark:bg-[#2A2D34] border border-black/10 dark:border-white/10 px-2 py-1 rounded text-xs outline-none"
        >
          {INVOICE_FONT_OPTIONS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>

        {/* Font Size Stepper */}
        <div className="inline-flex items-center border border-black/10 dark:border-white/10 rounded overflow-hidden">
          <button
            type="button"
            onClick={() =>
              patchActiveTextStyle({
                fontSize: Math.max(8, (activeFieldStyle.fontSize || 12) - 1),
              })
            }
            className="px-1.5 py-1 hover:bg-black/5 dark:hover:bg-white/10"
            title="Perkecil ukuran teks"
          >
            <Minus size={12} />
          </button>
          <span className="px-2 font-mono text-[11px] min-w-[36px] text-center">
            {activeFieldStyle.fontSize ? `${activeFieldStyle.fontSize}` : "Auto"}
          </span>
          <button
            type="button"
            onClick={() =>
              patchActiveTextStyle({
                fontSize: Math.min(48, (activeFieldStyle.fontSize || 12) + 1),
              })
            }
            className="px-1.5 py-1 hover:bg-black/5 dark:hover:bg-white/10"
            title="Perbesar ukuran teks"
          >
            <Plus size={12} />
          </button>
        </div>

        {/* Bold / Italic / Underline */}
        <div className="inline-flex items-center gap-0.5 border-l border-black/10 dark:border-white/10 pl-2">
          <button
            type="button"
            onClick={() => patchActiveTextStyle({ bold: !activeFieldStyle.bold })}
            className={`p-1.5 rounded ${
              activeFieldStyle.bold
                ? "bg-[#3f72b5] text-white"
                : "hover:bg-black/5 dark:hover:bg-white/10"
            }`}
            title="Bold"
          >
            <Bold size={13} />
          </button>
          <button
            type="button"
            onClick={() => patchActiveTextStyle({ italic: !activeFieldStyle.italic })}
            className={`p-1.5 rounded ${
              activeFieldStyle.italic
                ? "bg-[#3f72b5] text-white"
                : "hover:bg-black/5 dark:hover:bg-white/10"
            }`}
            title="Italic"
          >
            <Italic size={13} />
          </button>
          <button
            type="button"
            onClick={() =>
              patchActiveTextStyle({ underline: !activeFieldStyle.underline })
            }
            className={`p-1.5 rounded ${
              activeFieldStyle.underline
                ? "bg-[#3f72b5] text-white"
                : "hover:bg-black/5 dark:hover:bg-white/10"
            }`}
            title="Underline"
          >
            <Underline size={13} />
          </button>
        </div>

        {/* Align */}
        <div className="inline-flex items-center gap-0.5 border-l border-black/10 dark:border-white/10 pl-2">
          {(
            [
              { val: "left", icon: AlignLeft },
              { val: "center", icon: AlignCenter },
              { val: "right", icon: AlignRight },
            ] as const
          ).map((a) => {
            const Icon = a.icon;
            return (
              <button
                key={a.val}
                type="button"
                onClick={() => patchActiveTextStyle({ align: a.val })}
                className={`p-1.5 rounded ${
                  activeFieldStyle.align === a.val
                    ? "bg-[#3f72b5] text-white"
                    : "hover:bg-black/5 dark:hover:bg-white/10"
                }`}
                title={`Align ${a.val}`}
              >
                <Icon size={13} />
              </button>
            );
          })}
        </div>

        {/* Text Color Swatches */}
        <div className="inline-flex items-center gap-1 border-l border-black/10 dark:border-white/10 pl-2">
          {COLOR_SWATCHES.map((col) => (
            <button
              key={col}
              type="button"
              onClick={() => patchActiveTextStyle({ color: col })}
              style={{ backgroundColor: col }}
              className={`w-4 h-4 rounded-full border ${
                activeFieldStyle.color === col
                  ? "ring-2 ring-offset-1 ring-[#3f72b5]"
                  : "border-black/20"
              }`}
              title={`Warna ${col}`}
            />
          ))}
          <input
            type="color"
            value={activeFieldStyle.color || "#111111"}
            onChange={(e) => patchActiveTextStyle({ color: e.target.value })}
            className="w-5 h-5 p-0 border-0 bg-transparent cursor-pointer"
            title="Pilih warna kustom"
          />
        </div>

        {/* Auto-generate No Referensi button when Referensi field selected */}
        {selected?.type === "field" && selected.key === "reference" && (
          <button
            type="button"
            onClick={() =>
              setForm((prev) => ({
                ...prev,
                invoiceNumber: generateInvoiceRefNumber(
                  existingInvoices
                    .filter((inv) => inv.id !== editingInvoice?.id)
                    .map((inv) => inv.invoiceNumber),
                  prev.issueDate
                ),
              }))
            }
            className="px-2.5 py-1 bg-[#3f72b5]/10 text-[#3f72b5] hover:bg-[#3f72b5] hover:text-white border border-[#3f72b5]/30 rounded text-[11px] font-medium inline-flex items-center gap-1 transition-colors"
            title="Buat nomor referensi otomatis (INV-18/tahun/bulan/1801)"
          >
            <Sparkles size={11} />
            <span>Auto No. Referensi</span>
          </button>
        )}

        {/* Extra controls when a Free-Form Canvas Element is selected */}
        {activeElement && (
          <div className="inline-flex flex-wrap items-center gap-1.5 border-l border-black/10 dark:border-white/10 pl-2">
            {activeElement.kind !== "divider" && (
              <select
                value={activeElement.bgColor || "transparent"}
                onChange={(e) =>
                  patchActiveElement({ bgColor: e.target.value })
                }
                className="bg-offwhite-alt dark:bg-[#2A2D34] border border-black/10 dark:border-white/10 px-1.5 py-1 rounded text-[11px]"
                title="Background Kotak"
              >
                {BG_SWATCHES.map((bg) => (
                  <option key={bg.value} value={bg.value}>
                    Bg: {bg.label}
                  </option>
                ))}
              </select>
            )}

            {(activeElement.kind === "stamp" || activeElement.kind === "round_stamp") && (
              <button
                type="button"
                onClick={() =>
                  patchActiveElement({
                    rotation: activeElement.rotation ? 0 : -10,
                  })
                }
                className="px-2 py-1 border border-black/15 dark:border-white/15 rounded text-[11px] hover:border-[#3f72b5]"
                title="Putar Sudut Stempel"
              >
                <RotateCcw size={11} className="inline mr-1" />
                {activeElement.rotation ? "Luruskan" : "Miringkan"}
              </button>
            )}

            <button
              type="button"
              onClick={() => duplicateElement(activeElement)}
              className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10"
              title="Duplikat Elemen"
            >
              <Copy size={13} />
            </button>
            <button
              type="button"
              onClick={() => removeElement(activeElement.id)}
              className="p-1.5 rounded text-red-500 hover:bg-red-500/10"
              title="Hapus Elemen"
            >
              <Trash2 size={13} />
            </button>
          </div>
        )}
      </div>

      {/* 3. MAIN WORKSPACE */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* LEFT CANVA SIDEBAR RAIL */}
        <aside
          className={`no-print ${
            mobileRailOpen
              ? "fixed inset-y-12 left-0 z-40 flex w-72 shadow-2xl"
              : "hidden lg:flex w-72"
          } bg-[#25262B] text-neutral-200 border-r border-white/10 flex-col shrink-0`}
        >
          {/* 4 Rail Tabs */}
          <div className="grid grid-cols-4 border-b border-white/10 text-[10px]">
            {[
              { id: "text", label: "Teks & Box", icon: Type },
              { id: "theme", label: "Tema", icon: Palette },
              { id: "content", label: "Paket", icon: PackagePlus },
              { id: "options", label: "Opsi", icon: SlidersHorizontal },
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
            {/* TAB 1: TEKS, TEXT BOX, STEMPEL, GARIS */}
            {railTab === "text" && (
              <>
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">
                    Tambahkan Text Box ke Kanvas
                  </span>
                  <button
                    type="button"
                    onClick={() => addCanvasElement("heading")}
                    className="w-full text-left px-3 py-2.5 rounded bg-[#31333A] hover:bg-[#3B3E47] border border-white/10 font-bold text-base text-white transition-colors"
                  >
                    + Tambahkan Judul
                  </button>
                  <button
                    type="button"
                    onClick={() => addCanvasElement("subheading")}
                    className="w-full text-left px-3 py-2 rounded bg-[#31333A] hover:bg-[#3B3E47] border border-white/10 font-semibold text-xs text-white transition-colors"
                  >
                    + Tambahkan Subjudul
                  </button>
                  <button
                    type="button"
                    onClick={() => addCanvasElement("body")}
                    className="w-full text-left px-3 py-2 rounded bg-[#31333A] hover:bg-[#3B3E47] border border-white/10 text-[11px] text-neutral-200 transition-colors"
                  >
                    + Tambahkan Text Box Isi
                  </button>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/10">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">
                    Elemen Desain Lainnya
                  </span>
                  <button
                    type="button"
                    onClick={() => addCanvasElement("box")}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded bg-[#31333A] hover:bg-[#3B3E47] border border-white/10 text-xs text-white"
                  >
                    <Square size={14} className="text-emerald-400" />
                    <span>+ Kotak Info / Highlight</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => addCanvasElement("stamp")}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded bg-[#31333A] hover:bg-[#3B3E47] border border-white/10 text-xs text-white"
                  >
                    <Stamp size={14} className="text-red-400" />
                    <span>+ Stempel LUNAS (Merah)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => addCanvasElement("round_stamp")}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded bg-[#31333A] hover:bg-[#3B3E47] border border-white/10 text-xs text-white"
                  >
                    <Stamp size={14} className="text-sky-400" />
                    <span>+ Stempel Bulat Delapan Belas</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => addCanvasElement("divider")}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded bg-[#31333A] hover:bg-[#3B3E47] border border-white/10 text-xs text-white"
                  >
                    <Minus size={14} className="text-sky-400" />
                    <span>+ Garis Pemisah Horizontal</span>
                  </button>
                </div>

                {/* Active Layer List */}
                {elements.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">
                      Layer Elemen ({elements.length})
                    </span>
                    <div className="space-y-1">
                      {elements.map((el, i) => (
                        <div
                          key={el.id}
                          onClick={() => setSelected({ type: "element", id: el.id })}
                          className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded cursor-pointer border ${
                            selected?.type === "element" && selected.id === el.id
                              ? "bg-emerald-950/60 border-emerald-400 text-white"
                              : "bg-[#1B1C20] border-white/5 text-neutral-300"
                          }`}
                        >
                          <span className="truncate text-[11px]">
                            {i + 1}.{" "}
                            {el.kind === "divider"
                              ? "Garis Pemisah"
                              : el.text || el.kind}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeElement(el.id);
                            }}
                            className="text-neutral-400 hover:text-red-400"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* TAB 2: TEMA, FONT GLOBAL, LOGO & STEMPEL TTD */}
            {railTab === "theme" && (
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1.5">
                    Model Huruf Utama Dokumen
                  </span>
                  <div className="space-y-1.5">
                    {INVOICE_FONT_OPTIONS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setDesign({ ...design, fontFamily: f.id })}
                        style={{ fontFamily: f.cssFont }}
                        className={`w-full text-left px-3 py-2 rounded border transition-colors ${
                          (design.fontFamily || "sans") === f.id
                            ? "bg-[#31333A] border-emerald-400 text-white"
                            : "bg-[#1B1C20] border-white/10 text-neutral-300"
                        }`}
                      >
                        {f.label} — Contoh Teks
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1.5">
                    Warna Aksen Judul &amp; Klien
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { name: "Biru Resmi", hex: "#3f72b5" },
                      { name: "Forest Studio", hex: "#005343" },
                      { name: "Hitam Noir", hex: "#111111" },
                      { name: "Gold Luxury", hex: "#9c7a4c" },
                    ].map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setDesign({ ...design, accentColor: c.hex })}
                        className={`px-2.5 py-1.5 rounded border text-[11px] flex items-center gap-1.5 ${
                          accentColor === c.hex
                            ? "border-emerald-400 bg-[#31333A] text-white"
                            : "border-white/10 bg-[#1B1C20]"
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1.5">
                    Warna Header Tabel Produk
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { name: "Slate", hex: "#283039" },
                      { name: "Forest", hex: "#005343" },
                      { name: "Hitam", hex: "#111111" },
                      { name: "Biru", hex: "#3f72b5" },
                    ].map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() =>
                          setDesign({ ...design, tableHeaderBg: c.hex })
                        }
                        className={`px-2.5 py-1.5 rounded border text-[11px] flex items-center gap-1.5 ${
                          tableHeaderBg === c.hex
                            ? "border-emerald-400 bg-[#31333A] text-white"
                            : "border-white/10 bg-[#1B1C20]"
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-sm"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1.5">
                    Gaya Logo Header
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                    {(
                      [
                        { id: "forest", label: "Hijau" },
                        { id: "dark", label: "Hitam" },
                        { id: "hidden", label: "Sembunyi" },
                      ] as const
                    ).map((lt) => (
                      <button
                        key={lt.id}
                        type="button"
                        onClick={() => setDesign({ ...design, logoTone: lt.id })}
                        className={`py-1.5 rounded border ${
                          (design.logoTone || "forest") === lt.id
                            ? "border-emerald-400 bg-[#31333A] text-white"
                            : "border-white/10 bg-[#1B1C20]"
                        }`}
                      >
                        {lt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-white/10">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={design.showSignatureStamp !== false}
                      onChange={(e) =>
                        setDesign({ ...design, showSignatureStamp: e.target.checked })
                      }
                      className="accent-emerald-400"
                    />
                    <span>Tampilkan Tanda Tangan</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={design.showRoundStamp !== false}
                      onChange={(e) =>
                        setDesign({ ...design, showRoundStamp: e.target.checked })
                      }
                      className="accent-emerald-400"
                    />
                    <span>Tampilkan Stempel Bulat Resmi</span>
                  </label>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase text-neutral-400 block">
                      Warna Tinta Stempel Bulat
                    </span>
                    <div className="flex items-center gap-2">
                      {[
                        { label: "Biru Resmi", hex: "#1d4ed8" },
                        { label: "Ungu Stempel", hex: "#5b21b6" },
                        { label: "Hijau Studio", hex: "#005343" },
                        { label: "Merah", hex: "#dc2626" },
                        { label: "Hitam", hex: "#111111" },
                      ].map((sc) => (
                        <button
                          key={sc.hex}
                          type="button"
                          onClick={() =>
                            setDesign({ ...design, roundStampColor: sc.hex })
                          }
                          style={{ backgroundColor: sc.hex }}
                          className={`w-5 h-5 rounded-full border ${
                            (design.roundStampColor || "#1d4ed8") === sc.hex
                              ? "ring-2 ring-white"
                              : "border-white/30"
                          }`}
                          title={sc.label}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Preview + Download Stempel for Paper/Physical Production */}
                  <div className="p-3 bg-white rounded flex flex-col items-center gap-2.5">
                    <DelapanBelasOfficialStamp
                      color={design.roundStampColor || "#1d4ed8"}
                      size={92}
                      rotation={0}
                    />
                    <div className="grid grid-cols-2 gap-1.5 w-full">
                      <button
                        type="button"
                        onClick={() => handleDownloadOfficialStamp("png")}
                        className="py-1.5 px-2 bg-[#18191B] text-white hover:bg-[#005343] rounded text-[10px] flex items-center justify-center gap-1"
                        title="Download PNG transparan resolusi tinggi"
                      >
                        <Download size={11} />
                        <span>PNG</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadOfficialStamp("svg")}
                        className="py-1.5 px-2 border border-black/20 text-black hover:border-[#005343] rounded text-[10px] flex items-center justify-center gap-1"
                        title="Download file Vektor SVG untuk cetak stempel fisik"
                      >
                        <Download size={11} />
                        <span>SVG Vektor</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: PAKET & KLIEN CRM */}
            {railTab === "content" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">
                    Tambah Baris Paket ke Tabel
                  </span>
                  <button
                    type="button"
                    onClick={() => addItemRow()}
                    className="w-full py-2 px-3 rounded bg-white/10 hover:bg-white/15 text-white flex items-center justify-center gap-1.5"
                  >
                    <Plus size={14} />
                    <span>Tambah Baris Kosong</span>
                  </button>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {services.map((srv) => (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => addItemRow(srv)}
                        className="w-full text-left p-2 rounded bg-[#31333A] hover:bg-[#3B3E47] border border-white/5 hover:border-emerald-400/50"
                      >
                        <p className="font-medium text-white text-[11px]">{srv.name}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-white/10">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">
                    Pilih Klien CRM
                  </span>
                  <input
                    type="text"
                    value={crmSearch}
                    onChange={(e) => setCrmSearch(e.target.value)}
                    placeholder="Cari nama klien..."
                    className="w-full bg-[#18191B] border border-white/10 px-2.5 py-1.5 rounded text-xs text-white"
                  />
                  <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                    {filteredCrmClients.map((inq) => (
                      <button
                        key={inq.id}
                        type="button"
                        onClick={() => applyCrmClientToCanvas(inq)}
                        className="w-full text-left p-2 rounded bg-[#31333A] hover:bg-[#3B3E47] border border-white/5"
                      >
                        <p className="font-medium text-white text-[11px]">{inq.name}</p>
                        <p className="text-[10px] text-emerald-400">{inq.service}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={applyPdfSamplePreset}
                  className="w-full py-2 px-3 rounded border border-white/15 hover:border-emerald-400 text-neutral-200 text-[11px] flex items-center justify-center gap-1.5"
                >
                  <Layers size={13} />
                  <span>Muat Contoh PT. Inspira</span>
                </button>
              </div>
            )}

            {/* TAB 4: OPSI PEMBAYARAN & CATATAN */}
            {railTab === "options" && (
              <div className="space-y-3.5">
                <div>
                  <label className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">
                    WhatsApp Klien
                  </label>
                  <input
                    type="text"
                    value={form.clientWhatsapp}
                    onChange={(e) =>
                      setForm({ ...form, clientWhatsapp: e.target.value })
                    }
                    placeholder="0812..."
                    className="w-full bg-[#18191B] border border-white/10 px-2.5 py-1.5 rounded text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">
                    Tanggal Acara (Sync Kalender &amp; Job)
                  </label>
                  <input
                    type="date"
                    value={form.eventDate}
                    onChange={(e) =>
                      setForm({ ...form, eventDate: e.target.value })
                    }
                    className="w-full bg-[#18191B] border border-white/10 px-2.5 py-1.5 rounded text-xs text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">
                      Diskon (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={25000}
                      value={form.discount}
                      onChange={(e) =>
                        setForm({ ...form, discount: Number(e.target.value) || 0 })
                      }
                      className="w-full bg-[#18191B] border border-white/10 px-2 py-1.5 rounded text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">
                      Pajak (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={form.taxPercent}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          taxPercent: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full bg-[#18191B] border border-white/10 px-2 py-1.5 rounded text-xs text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">
                    Sudah Dibayar / DP (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    value={form.paidAmount}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        paidAmount: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full bg-[#18191B] border border-white/10 px-2.5 py-1.5 rounded text-xs text-white"
                  />
                </div>
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(design.showBankOnCanvas)}
                      onChange={(e) =>
                        setDesign({
                          ...design,
                          showBankOnCanvas: e.target.checked,
                        })
                      }
                      className="accent-emerald-400"
                    />
                    <span>Tampilkan Rekening Bank di Kertas</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(design.showNotesOnCanvas)}
                      onChange={(e) => {
                        setDesign({
                          ...design,
                          showNotesOnCanvas: e.target.checked,
                        });
                        if (e.target.checked && !form.notes) {
                          setForm((p) => ({
                            ...p,
                            notes:
                              settings?.invoiceTerms ||
                              "Pembayaran DP 30% untuk mengunci jadwal acara.",
                          }));
                        }
                      }}
                      className="accent-emerald-400"
                    />
                    <span>Tampilkan Catatan di Kertas</span>
                  </label>
                </div>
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
              <span>Tutup Panel</span>
            </button>
          </div>
        </aside>

        {/* CENTER INTERACTIVE A4 CANVAS */}
        <main
          onClick={() => setSelected(null)}
          className="flex-1 overflow-y-auto p-3 sm:p-8 flex flex-col items-center"
        >
          <div className="no-print w-full max-w-[794px] flex items-center justify-between text-[11px] text-neutral-600 dark:text-neutral-400 mb-3 px-1">
            <span>
              Klik teks mana saja untuk atur model font/warna di toolbar atas, atau seret Text Box &amp; Stempel bebas di kanvas.
            </span>
            <div className="hidden sm:flex items-center gap-1.5">
              {[85, 100].map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoom(z);
                  }}
                  className={`px-2 py-0.5 rounded font-mono text-[10px] ${
                    zoom === z
                      ? "bg-[#18191B] text-white dark:bg-white dark:text-black"
                      : "bg-white/70 dark:bg-white/10"
                  }`}
                >
                  {z}%
                </button>
              ))}
            </div>
          </div>

          {/* A4 PAPER CANVAS */}
          <div
            ref={canvasRef}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelected(null);
            }}
            style={{
              fontFamily: getCssFontFamily(design.fontFamily || "sans"),
              transform: zoom !== 100 ? `scale(${zoom / 100})` : undefined,
              transformOrigin: "top center",
            }}
            className="invoice-printable-area invoice-modal-card relative w-full max-w-[794px] min-h-[1060px] bg-white text-[#111111] shadow-[0_12px_42px_rgba(0,0,0,0.22)] p-8 sm:p-12 md:p-14 transition-transform"
          >
            {/* Header Row */}
            <div className="invoice-header-row flex flex-col sm:flex-row justify-between items-start gap-6 mb-10">
              <div>
                {design.logoTone !== "hidden" && (
                  <Image
                    src="/logo.png"
                    alt="Delapan Belas"
                    width={190}
                    height={100}
                    unoptimized
                    style={{ filter: logoFilter }}
                    className="h-16 sm:h-20 w-auto object-contain"
                  />
                )}
              </div>

              <div className="sm:text-right w-full sm:w-auto sm:min-w-[270px]">
                <h2
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected({ type: "field", key: "invoiceTitle", label: "Judul Invoice" });
                  }}
                  style={{
                    color: accentColor,
                    fontSize: "26px",
                    fontWeight: 700,
                    ...buildTextStyleCss(fieldStyles.invoiceTitle, design.fontFamily),
                  }}
                  className={`leading-none mb-4 cursor-pointer rounded-[2px] px-1 -mx-1 inline-block ${
                    selected?.type === "field" && selected.key === "invoiceTitle"
                      ? "ring-2 ring-[#3f72b5]"
                      : "hover:ring-1 hover:ring-dashed hover:ring-[#3f72b5]/60"
                  }`}
                >
                  Invoice
                </h2>
                <table className="w-full text-[11px] text-[#222222] border-collapse">
                  <tbody>
                    <tr>
                      <td className="py-0.5 pr-5 text-left sm:text-right text-[#333333]">
                        Referensi
                      </td>
                      <td className="py-0.5 text-right w-44">
                        <CanvasEditableText
                          singleLine
                          align="right"
                          value={form.invoiceNumber}
                          onFocusField={() =>
                            setSelected({ type: "field", key: "reference", label: "Referensi" })
                          }
                          style={buildTextStyleCss(fieldStyles.reference, design.fontFamily)}
                          onChange={(val) => setForm({ ...form, invoiceNumber: val })}
                          className="text-[11px] text-[#111111]"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td className="py-0.5 pr-5 text-left sm:text-right text-[#333333]">
                        Tanggal
                      </td>
                      <td className="py-0.5 text-right">
                        <CanvasDateInline
                          value={form.issueDate}
                          onChange={(val) =>
                            setForm((prev) => {
                              const isAutoPattern =
                                !prev.invoiceNumber.trim() ||
                                /^INV-18\/\d{4}\/\d{2}\/\d+$/i.test(
                                  prev.invoiceNumber.trim()
                                );
                              return {
                                ...prev,
                                issueDate: val,
                                ...(!editingInvoice && isAutoPattern
                                  ? {
                                      invoiceNumber: generateInvoiceRefNumber(
                                        existingInvoices.map(
                                          (inv) => inv.invoiceNumber
                                        ),
                                        val
                                      ),
                                    }
                                  : {}),
                              };
                            })
                          }
                        />
                      </td>
                    </tr>
                    <tr>
                      <td className="py-0.5 pr-5 text-left sm:text-right text-[#333333]">
                        Tgl. Jatuh Tempo
                      </td>
                      <td className="py-0.5 text-right">
                        <CanvasDateInline
                          value={form.dueDate}
                          onChange={(val) => setForm({ ...form, dueDate: val })}
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 2-Column Company & Client Section */}
            <div className="invoice-two-col grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12 mb-10 text-[11px]">
              <div>
                <h3 className="font-bold text-[11px] text-[#111111] pb-1.5 border-b-2 border-[#111111]">
                  Informasi Perusahaan
                </h3>
                <div className="pt-2.5 space-y-0.5 text-[#333333]">
                  <CanvasEditableText
                    singleLine
                    value={design.companyDomain || DEFAULT_COMPANY_INFO.domain}
                    onFocusField={() =>
                      setSelected({ type: "field", key: "companyDomain", label: "Domain Studio" })
                    }
                    style={{
                      color: accentColor,
                      fontWeight: 700,
                      fontSize: "12px",
                      ...buildTextStyleCss(fieldStyles.companyDomain, design.fontFamily),
                    }}
                    onChange={(val) => setDesign({ ...design, companyDomain: val })}
                  />
                  <CanvasEditableText
                    singleLine
                    value={design.companyAddress || DEFAULT_COMPANY_INFO.address}
                    onFocusField={() =>
                      setSelected({ type: "field", key: "companyInfo", label: "Alamat Perusahaan" })
                    }
                    style={buildTextStyleCss(fieldStyles.companyInfo, design.fontFamily)}
                    onChange={(val) => setDesign({ ...design, companyAddress: val })}
                    className="text-[11px] text-[#444444]"
                  />
                  <div className="flex items-center gap-1">
                    <span className="text-[#444444] shrink-0">Telp:</span>
                    <CanvasEditableText
                      singleLine
                      value={design.companyPhone || DEFAULT_COMPANY_INFO.phone}
                      onFocusField={() =>
                        setSelected({ type: "field", key: "companyInfo", label: "Info Perusahaan" })
                      }
                      style={buildTextStyleCss(fieldStyles.companyInfo, design.fontFamily)}
                      onChange={(val) => setDesign({ ...design, companyPhone: val })}
                      className="text-[11px] text-[#444444]"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[#444444] shrink-0">Email:</span>
                    <CanvasEditableText
                      singleLine
                      value={design.companyEmail || DEFAULT_COMPANY_INFO.email}
                      onFocusField={() =>
                        setSelected({ type: "field", key: "companyInfo", label: "Info Perusahaan" })
                      }
                      style={buildTextStyleCss(fieldStyles.companyInfo, design.fontFamily)}
                      onChange={(val) => setDesign({ ...design, companyEmail: val })}
                      className="text-[11px] text-[#444444]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-[11px] text-[#111111] pb-1.5 border-b-2 border-[#111111]">
                  Tagihan Kepada
                </h3>
                <div className="pt-2.5 space-y-0.5">
                  <CanvasEditableText
                    singleLine
                    value={form.clientName}
                    placeholder="Ketik Nama Klien / Perusahaan..."
                    onFocusField={() =>
                      setSelected({ type: "field", key: "clientName", label: "Nama Klien" })
                    }
                    style={{
                      color: accentColor,
                      fontWeight: 700,
                      fontSize: "12px",
                      ...buildTextStyleCss(fieldStyles.clientName, design.fontFamily),
                    }}
                    onChange={(val) => setForm({ ...form, clientName: val })}
                  />
                  <CanvasEditableText
                    value={form.clientAddress}
                    placeholder="Ketik alamat klien..."
                    onFocusField={() =>
                      setSelected({ type: "field", key: "clientAddress", label: "Alamat Klien" })
                    }
                    style={buildTextStyleCss(fieldStyles.clientAddress, design.fontFamily)}
                    onChange={(val) => setForm({ ...form, clientAddress: val })}
                    className="text-[11px] text-[#444444] leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {/* 5-Column Items Table */}
            <div className="mb-4 relative">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    style={{ backgroundColor: tableHeaderBg }}
                    className="text-white text-[11px] font-semibold"
                  >
                    <th className="py-2.5 px-3 w-[25%]">Produk</th>
                    <th className="py-2.5 px-3 w-[35%]">Deskripsi</th>
                    <th className="py-2.5 px-3 text-center w-[12%]">Kuantitas</th>
                    <th className="py-2.5 px-3 text-right w-[14%]">Harga</th>
                    <th className="py-2.5 px-3 text-right w-[14%]">Jumlah</th>
                  </tr>
                </thead>
                <tbody>
                  {form.items.map((item, idx) => (
                    <tr
                      key={item.id}
                      className={`group text-[11px] text-[#222222] border-t-2 border-white relative ${
                        idx % 2 === 0 ? "bg-[#e9eaec]" : "bg-[#f3f4f6]"
                      }`}
                    >
                      <td className="py-2 px-3 align-top">
                        <CanvasEditableText
                          value={item.title}
                          placeholder="Nama produk / paket"
                          onFocusField={() =>
                            setSelected({ type: "field", key: "tableText", label: "Teks Tabel" })
                          }
                          style={buildTextStyleCss(fieldStyles.tableText, design.fontFamily)}
                          onChange={(val) => {
                            const next = [...form.items];
                            next[idx] = { ...next[idx], title: val };
                            setForm({ ...form, items: next });
                          }}
                          className="text-[11px] text-[#111111]"
                        />
                      </td>
                      <td className="py-2 px-3 align-top">
                        <CanvasEditableText
                          value={item.description || ""}
                          placeholder="Deskripsi layanan..."
                          onFocusField={() =>
                            setSelected({ type: "field", key: "tableText", label: "Teks Tabel" })
                          }
                          style={buildTextStyleCss(fieldStyles.tableText, design.fontFamily)}
                          onChange={(val) => {
                            const next = [...form.items];
                            next[idx] = { ...next[idx], description: val };
                            setForm({ ...form, items: next });
                          }}
                          className="text-[11px] text-[#333333]"
                        />
                      </td>
                      <td className="py-2 px-3 align-top text-center">
                        <input
                          type="number"
                          min={1}
                          value={item.qty}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            const next = [...form.items];
                            next[idx] = {
                              ...next[idx],
                              qty: Math.max(1, Number(e.target.value) || 1),
                            };
                            setForm({ ...form, items: next });
                          }}
                          className="w-12 text-center bg-transparent border-none outline-none rounded-[2px] py-0.5 hover:ring-1 hover:ring-dashed hover:ring-[#3f72b5]/70 focus:ring-2 focus:ring-[#3f72b5]"
                        />
                      </td>
                      <td className="py-2 px-3 align-top text-right">
                        <CanvasPriceInput
                          value={item.unitPrice}
                          onFocusField={() =>
                            setSelected({ type: "field", key: "tableText", label: "Harga Tabel" })
                          }
                          style={buildTextStyleCss(fieldStyles.tableText, design.fontFamily)}
                          onChange={(val) => {
                            const next = [...form.items];
                            next[idx] = { ...next[idx], unitPrice: val };
                            setForm({ ...form, items: next });
                          }}
                          className="text-[11px] text-[#111111]"
                        />
                      </td>
                      <td className="py-2 px-3 align-top text-right tabular-nums relative">
                        <div className="py-0.5">
                          {formatNumberId(item.qty * item.unitPrice)}
                        </div>

                        <div className="no-print opacity-0 group-hover:opacity-100 focus-within:opacity-100 absolute -right-2 top-1/2 -translate-y-1/2 translate-x-full flex items-center gap-1 pl-2 transition-opacity">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              duplicateItemRow(idx);
                            }}
                            className="p-1 bg-white border border-black/15 rounded shadow-sm text-neutral-600 hover:text-[#3f72b5]"
                            title="Duplikat baris"
                          >
                            <Copy size={11} />
                          </button>
                          {form.items.length > 1 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setForm({
                                  ...form,
                                  items: form.items.filter((_, i) => i !== idx),
                                });
                              }}
                              className="p-1 bg-white border border-black/15 rounded shadow-sm text-red-500 hover:text-red-700"
                              title="Hapus baris"
                            >
                              <Trash2 size={11} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="no-print mt-2 flex justify-start">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    addItemRow();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] text-[#3f72b5] hover:bg-[#3f72b5]/10 transition-colors"
                >
                  <Plus size={12} />
                  <span>Tambah Baris Produk</span>
                </button>
              </div>
            </div>

            {/* Totals Block */}
            <div className="flex justify-end mb-5">
              <div className="w-full sm:w-[300px] space-y-2 text-[#111111]">
                <div className="flex justify-between items-center text-[11px] font-bold">
                  <span>Subtotal</span>
                  <span className="tabular-nums">
                    {formatRpId(liveTotals.subtotal)}
                  </span>
                </div>

                {liveTotals.discount > 0 && (
                  <div className="flex justify-between items-center text-[11px] text-red-600">
                    <span>Diskon</span>
                    <span className="tabular-nums">
                      -{formatRpId(liveTotals.discount)}
                    </span>
                  </div>
                )}

                {liveTotals.taxAmount > 0 && (
                  <div className="flex justify-between items-center text-[11px]">
                    <span>Pajak ({form.taxPercent}%)</span>
                    <span className="tabular-nums">
                      {formatRpId(liveTotals.taxAmount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between items-baseline pt-1 text-[15px] font-bold">
                  <span className="border-b-2 border-[#111111] pb-0.5">Total</span>
                  <span className="border-b-2 border-[#111111] pb-0.5 tabular-nums">
                    {formatRpId(liveTotals.total)}
                  </span>
                </div>

                {liveTotals.paid > 0 && (
                  <div className="pt-2 space-y-1 text-[11px]">
                    <div className="flex justify-between text-emerald-700">
                      <span>Sudah Dibayar (DP)</span>
                      <span className="tabular-nums">
                        {formatRpId(liveTotals.paid)}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span>Sisa Tagihan</span>
                      <span className="tabular-nums">
                        {formatRpId(liveTotals.remaining)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Terbilang + Auto Red LUNAS Stamp if Paid */}
            <div className="flex items-start justify-between gap-4 mb-10">
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setSelected({ type: "field", key: "terbilang", label: "Terbilang" });
                }}
                style={buildTextStyleCss(fieldStyles.terbilang, design.fontFamily)}
                className={`text-[11px] text-[#111111] cursor-pointer rounded-[2px] px-1 -mx-1 py-0.5 ${
                  selected?.type === "field" && selected.key === "terbilang"
                    ? "ring-2 ring-[#3f72b5]"
                    : "hover:ring-1 hover:ring-dashed hover:ring-[#3f72b5]/60"
                }`}
              >
                <p className="font-semibold">Terbilang</p>
                <p className="mt-0.5 opacity-90">{terbilangRupiah(liveTotals.total)}</p>
              </div>

              {form.status === "paid" &&
                !elements.some(
                  (el) => el.kind === "stamp" && /lunas/i.test(el.text || "")
                ) && (
                  <div className="border-[3px] border-[#dc2626] text-[#dc2626] font-bold tracking-[0.22em] uppercase px-4 py-1 rounded-[4px] -rotate-6 text-base select-none shrink-0">
                    LUNAS
                  </div>
                )}
            </div>

            {/* Signature & Optional Bank/Notes */}
            <div className="invoice-sign-grid grid grid-cols-1 sm:grid-cols-12 gap-6 items-end pt-2">
              <div className="invoice-sign-left sm:col-span-7 space-y-2.5 text-[10.5px] text-[#444444]">
                {design.showBankOnCanvas && settings?.bankAccountNumber && (
                  <div className="space-y-0.5">
                    <p className="font-semibold text-[#111111]">
                      Pembayaran Transfer:
                    </p>
                    <p>
                      {settings.bankName || "BCA"} — {settings.bankAccountNumber} (a.n.{" "}
                      {settings.bankAccountHolder || settings.studioName})
                    </p>
                  </div>
                )}

                {design.showNotesOnCanvas && (
                  <div>
                    <p className="font-semibold text-[#111111]">Catatan:</p>
                    <CanvasEditableText
                      value={form.notes}
                      placeholder="Ketik catatan / syarat pembayaran..."
                      onFocusField={() =>
                        setSelected({ type: "field", key: "notes", label: "Catatan" })
                      }
                      style={buildTextStyleCss(fieldStyles.notes, design.fontFamily)}
                      onChange={(val) => setForm({ ...form, notes: val })}
                      className="text-[10.5px] text-[#444444]"
                    />
                  </div>
                )}
              </div>

              <div className="invoice-sign-right sm:col-span-5 text-center sm:pl-12 relative">
                <p className="text-[11px] text-[#111111]">Dengan Hormat,</p>
                <div className="h-24 relative flex items-center justify-center my-1">
                  {design.showRoundStamp !== false && (
                    <div className="absolute left-1/2 -translate-x-[76px] top-1/2 -translate-y-1/2 opacity-80 pointer-events-none">
                      <DelapanBelasOfficialStamp
                        color={design.roundStampColor || "#1d4ed8"}
                        size={104}
                        rotation={-10}
                      />
                    </div>
                  )}
                  {design.showSignatureStamp !== false && (
                    <Image
                      src="/signature.png"
                      alt="Tanda Tangan Delapan Belas"
                      width={110}
                      height={110}
                      unoptimized
                      className="h-20 w-auto object-contain select-none pointer-events-none relative z-10"
                    />
                  )}
                </div>
                <div className="max-w-[140px] mx-auto border-b border-[#111111] pb-0.5">
                  <CanvasEditableText
                    singleLine
                    align="center"
                    value={design.signerName || DEFAULT_COMPANY_INFO.signerName}
                    onFocusField={() =>
                      setSelected({ type: "field", key: "signer", label: "Penandatangan" })
                    }
                    style={buildTextStyleCss(fieldStyles.signer, design.fontFamily)}
                    onChange={(val) => setDesign({ ...design, signerName: val })}
                    className="text-[11px] font-medium text-[#111111]"
                  />
                </div>
                <div className="max-w-[140px] mx-auto mt-0.5">
                  <CanvasEditableText
                    singleLine
                    align="center"
                    value={design.signerRole || DEFAULT_COMPANY_INFO.signerRole}
                    onFocusField={() =>
                      setSelected({ type: "field", key: "signer", label: "Jabatan" })
                    }
                    style={buildTextStyleCss(fieldStyles.signer, design.fontFamily)}
                    onChange={(val) => setDesign({ ...design, signerRole: val })}
                    className="text-[11px] text-[#222222]"
                  />
                </div>
              </div>
            </div>

            {/* FREE-FORM DRAGGABLE CANVA ELEMENTS (Text Boxes, Stamps, Boxes, Dividers) */}
            {elements.map((el) => {
              const isSelected =
                selected?.type === "element" && selected.id === el.id;

              return (
                <div
                  key={el.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected({ type: "element", id: el.id });
                  }}
                  style={{
                    position: "absolute",
                    left: `${el.x}px`,
                    top: `${el.y}px`,
                    width: `${el.width}px`,
                    transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
                  }}
                  className={`group rounded-[2px] transition-shadow ${
                    isSelected
                      ? "ring-2 ring-[#3f72b5] z-20"
                      : "hover:ring-1 hover:ring-dashed hover:ring-[#3f72b5]/70 z-10"
                  }`}
                >
                  {/* Drag Handle Pill (shown on hover / selection, never printed) */}
                  <div
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelected({ type: "element", id: el.id });
                      dragStateRef.current = {
                        id: el.id,
                        mode: "move",
                        startX: e.clientX,
                        startY: e.clientY,
                        origX: el.x,
                        origY: el.y,
                        origWidth: el.width,
                      };
                    }}
                    className={`no-print ${
                      isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    } absolute -top-5 left-0 inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#3f72b5] text-white text-[9px] rounded-t cursor-grab active:cursor-grabbing select-none`}
                  >
                    <GripHorizontal size={11} />
                    <span>Geser</span>
                  </div>

                  {/* Right-edge Resize Handle (never printed) */}
                  <div
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelected({ type: "element", id: el.id });
                      dragStateRef.current = {
                        id: el.id,
                        mode: "resize",
                        startX: e.clientX,
                        startY: e.clientY,
                        origX: el.x,
                        origY: el.y,
                        origWidth: el.width,
                      };
                    }}
                    className={`no-print ${
                      isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    } absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-5 bg-white border border-[#3f72b5] rounded-full cursor-ew-resize`}
                    title="Tarik untuk atur lebar"
                  />

                  {el.kind === "divider" ? (
                    <div
                      style={{
                        borderBottom: `2px solid ${el.borderColor || "#111111"}`,
                      }}
                      className="w-full my-2"
                    />
                  ) : el.kind === "round_stamp" ? (
                    <div className="flex items-center justify-center">
                      <DelapanBelasOfficialStamp
                        color={el.color || design.roundStampColor || "#1d4ed8"}
                        size={el.width}
                        rotation={0}
                        className="opacity-85"
                      />
                    </div>
                  ) : (
                    <div
                      style={{
                        backgroundColor:
                          el.bgColor && el.bgColor !== "transparent"
                            ? el.bgColor
                            : undefined,
                        border:
                          el.kind === "stamp"
                            ? `3px solid ${el.borderColor || el.color || "#047857"}`
                            : el.kind === "box" || (el.borderColor && el.borderColor !== "transparent")
                            ? `1px solid ${el.borderColor || "#d1d5db"}`
                            : undefined,
                        padding:
                          el.kind === "stamp"
                            ? "4px 10px"
                            : el.kind === "box" || (el.bgColor && el.bgColor !== "transparent")
                            ? "8px 10px"
                            : "2px 4px",
                        borderRadius: el.kind === "stamp" ? "4px" : "2px",
                      }}
                    >
                      <CanvasEditableText
                        value={el.text}
                        placeholder="Ketik teks di sini..."
                        onFocusField={() =>
                          setSelected({ type: "element", id: el.id })
                        }
                        align={el.align || "left"}
                        style={buildTextStyleCss(el, design.fontFamily)}
                        onChange={(val) => {
                          setDesign((prev) => ({
                            ...prev,
                            elements: (prev.elements || []).map((item) =>
                              item.id === el.id ? { ...item, text: val } : item
                            ),
                          }));
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
