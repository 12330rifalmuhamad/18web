"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  Download,
  Edit,
  Eye,
  FileSpreadsheet,
  FileText,
  MessageSquare,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
  Wallet,
  X,
  Check,
} from "lucide-react";
import {
  CSV_INVOICE_TEMPLATE,
  ImportedInvoiceDraft,
} from "@/lib/invoiceImportParser";
import {
  Inquiry,
  Invoice,
  InvoiceItem,
  InvoiceStatus,
  Service,
  StudioJob,
  WebsiteSettings,
} from "@/lib/types";
import JobFormModal from "./JobFormModal";

interface InvoicesPanelProps {
  invoices: Invoice[];
  jobs?: StudioJob[];
  nextInvoiceNumber: string;
  inquiries: Inquiry[];
  services: Service[];
  settings: WebsiteSettings | null;
  draftFromLead: Inquiry | null;
  onClearDraftFromLead: () => void;
  onRefresh: () => Promise<void> | void;
  showToast: (type: "success" | "error", message: string) => void;
}

const STATUS_META: Record<
  InvoiceStatus,
  { label: string; badgeClass: string }
> = {
  draft: {
    label: "Draft",
    badgeClass:
      "bg-stone-100 text-stone-700 border-stone-300 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700",
  },
  sent: {
    label: "Terkirim",
    badgeClass:
      "bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
  },
  partial_paid: {
    label: "DP / Cicilan",
    badgeClass:
      "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  },
  paid: {
    label: "Lunas",
    badgeClass:
      "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  },
  overdue: {
    label: "Jatuh Tempo",
    badgeClass:
      "bg-red-100 text-red-800 border-red-300 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800",
  },
  cancelled: {
    label: "Dibatalkan",
    badgeClass:
      "bg-neutral-200 text-neutral-500 border-neutral-300 dark:bg-neutral-900 dark:text-neutral-500 dark:border-neutral-800",
  },
};

const formatRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatNumberId = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);

const formatRpId = (amount: number) => `Rp ${formatNumberId(amount)}`;

const formatDateSlash = (dateStr: string) => {
  if (!dateStr) return "-";
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  return dateStr;
};

const terbilangCore = (num: number): string => {
  const satuan = [
    "",
    "Satu",
    "Dua",
    "Tiga",
    "Empat",
    "Lima",
    "Enam",
    "Tujuh",
    "Delapan",
    "Sembilan",
    "Sepuluh",
    "Sebelas",
  ];
  const n = Math.floor(Math.abs(num));
  if (n < 12) return satuan[n];
  if (n < 20) return `${terbilangCore(n - 10)} Belas`;
  if (n < 100) {
    const puluh = `${terbilangCore(Math.floor(n / 10))} Puluh`;
    const sisa = n % 10;
    return sisa ? `${puluh} ${terbilangCore(sisa)}` : puluh;
  }
  if (n < 200) {
    const sisa = n - 100;
    return sisa ? `Seratus ${terbilangCore(sisa)}` : "Seratus";
  }
  if (n < 1000) {
    const ratus = `${terbilangCore(Math.floor(n / 100))} Ratus`;
    const sisa = n % 100;
    return sisa ? `${ratus} ${terbilangCore(sisa)}` : ratus;
  }
  if (n < 2000) {
    const sisa = n - 1000;
    return sisa ? `Seribu ${terbilangCore(sisa)}` : "Seribu";
  }
  if (n < 1_000_000) {
    const ribu = `${terbilangCore(Math.floor(n / 1000))} Ribu`;
    const sisa = n % 1000;
    return sisa ? `${ribu} ${terbilangCore(sisa)}` : ribu;
  }
  if (n < 1_000_000_000) {
    const juta = `${terbilangCore(Math.floor(n / 1_000_000))} Juta`;
    const sisa = n % 1_000_000;
    return sisa ? `${juta} ${terbilangCore(sisa)}` : juta;
  }
  if (n < 1_000_000_000_000) {
    const miliar = `${terbilangCore(Math.floor(n / 1_000_000_000))} Miliar`;
    const sisa = n % 1_000_000_000;
    return sisa ? `${miliar} ${terbilangCore(sisa)}` : miliar;
  }
  const triliun = `${terbilangCore(Math.floor(n / 1_000_000_000_000))} Triliun`;
  const sisa = n % 1_000_000_000_000;
  return sisa ? `${triliun} ${terbilangCore(sisa)}` : triliun;
};

const terbilangRupiah = (amount: number): string => {
  const n = Math.round(amount || 0);
  if (n <= 0) return "Nol Rupiah";
  return `${terbilangCore(n).replace(/\s+/g, " ").trim()} Rupiah`;
};

const normalizeWaNumber = (raw: string) => {
  const digits = (raw || "").replace(/[^0-9]/g, "");
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  return digits;
};

const parseDefaultServicePrice = (priceText?: string): number => {
  if (!priceText) return 1500000;
  const digits = priceText.replace(/[^0-9]/g, "");
  const num = Number.parseInt(digits, 10);
  return Number.isFinite(num) && num > 0 ? num : 1500000;
};

const todayIso = () => new Date().toISOString().split("T")[0];
const plusDaysIso = (days: number) =>
  new Date(Date.now() + days * 86400000).toISOString().split("T")[0];

export default function InvoicesPanel({
  invoices,
  jobs = [],
  nextInvoiceNumber,
  inquiries,
  services,
  settings,
  draftFromLead,
  onClearDraftFromLead,
  onRefresh,
  showToast,
}: InvoicesPanelProps) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [autoCreateJobOnSave, setAutoCreateJobOnSave] = useState(true);
  const [jobModalInvoice, setJobModalInvoice] = useState<Invoice | null>(null);

  // Import Invoice Modal state
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [parsingImport, setParsingImport] = useState(false);
  const [committingImport, setCommittingImport] = useState(false);
  const [importDrafts, setImportDrafts] = useState<ImportedInvoiceDraft[]>([]);
  const [importWarnings, setImportWarnings] = useState<string[]>([]);
  const [duplicateMode, setDuplicateMode] = useState<"skip" | "overwrite">("skip");

  const [form, setForm] = useState({
    invoiceNumber: nextInvoiceNumber,
    inquiryId: "",
    clientName: "",
    clientEmail: "",
    clientWhatsapp: "",
    clientAddress: "",
    serviceName: services[0]?.name || "Wedding Photography",
    eventDate: "",
    issueDate: todayIso(),
    dueDate: plusDaysIso(7),
    items: [
      {
        id: `item-${Date.now()}`,
        title: services[0]?.name || "Sesi Dokumentasi Fotografi",
        description: "Full coverage & hand color-graded deliverables",
        qty: 1,
        unitPrice: 2500000,
      },
    ] as InvoiceItem[],
    discount: 0,
    taxPercent: 0,
    paidAmount: 0,
    status: "sent" as InvoiceStatus,
    paymentMethod: "Transfer Bank",
    notes:
      settings?.invoiceTerms ||
      "Down payment (DP) 30% diperlukan untuk mengunci tanggal. Pelunasan maksimal H-3 sebelum acara.",
  });

  // Automatically open Builder pre-filled when coming from CRM "Buat Invoice"
  useEffect(() => {
    if (!draftFromLead) return;
    const matchedSrv = services.find((s) =>
      s.name.toLowerCase().includes(draftFromLead.service.toLowerCase())
    );
    const defaultPrice =
      draftFromLead.estimatedValue && draftFromLead.estimatedValue > 0
        ? draftFromLead.estimatedValue
        : parseDefaultServicePrice(matchedSrv?.price);

    setEditingInvoice(null);
    setForm({
      invoiceNumber: nextInvoiceNumber,
      inquiryId: draftFromLead.id,
      clientName: draftFromLead.name,
      clientEmail: draftFromLead.email || "",
      clientWhatsapp: draftFromLead.whatsapp,
      clientAddress: draftFromLead.eventLocation || "",
      serviceName: draftFromLead.service,
      eventDate: draftFromLead.eventDate || "",
      issueDate: todayIso(),
      dueDate: plusDaysIso(7),
      items: [
        {
          id: `item-${Date.now()}`,
          title: draftFromLead.service,
          description: matchedSrv?.tagline || "Dokumentasi editorial Delapan Belas Studio",
          qty: 1,
          unitPrice: defaultPrice,
        },
      ],
      discount: 0,
      taxPercent: 0,
      paidAmount: 0,
      status: "sent",
      paymentMethod: `Transfer ${settings?.bankName || "Bank"}`,
      notes:
        settings?.invoiceTerms ||
        "Down payment (DP) 30% diperlukan untuk mengunci tanggal. Pelunasan maksimal H-3 sebelum acara.",
    });
    setBuilderOpen(true);
    onClearDraftFromLead();
  }, [draftFromLead, nextInvoiceNumber, services, settings, onClearDraftFromLead]);

  const metrics = useMemo(() => {
    const active = invoices.filter((i) => i.status !== "cancelled");
    const totalBilled = active.reduce((s, i) => s + i.total, 0);
    const totalPaid = active.reduce((s, i) => s + i.paidAmount, 0);
    const outstanding = Math.max(0, totalBilled - totalPaid);
    const paidCount = active.filter((i) => i.status === "paid").length;
    return { totalBilled, totalPaid, outstanding, paidCount, activeCount: active.length };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== "all" && inv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.clientName.toLowerCase().includes(q) ||
        inv.serviceName.toLowerCase().includes(q) ||
        inv.clientWhatsapp.toLowerCase().includes(q)
      );
    });
  }, [invoices, statusFilter, searchQuery]);

  // Live totals in Builder
  const liveTotals = useMemo(() => {
    const subtotal = form.items.reduce(
      (s, it) => s + Math.max(0, Number(it.qty) || 0) * Math.max(0, Number(it.unitPrice) || 0),
      0
    );
    const discount = Math.max(0, Math.min(subtotal, Number(form.discount) || 0));
    const afterDisc = subtotal - discount;
    const taxAmount = Math.round((afterDisc * Math.max(0, Number(form.taxPercent) || 0)) / 100);
    const total = Math.max(0, afterDisc + taxAmount);
    const paid = Math.max(0, Number(form.paidAmount) || 0);
    const remaining = Math.max(0, total - paid);
    return { subtotal, discount, taxAmount, total, paid, remaining };
  }, [form.items, form.discount, form.taxPercent, form.paidAmount]);

  const openNewBuilder = () => {
    setEditingInvoice(null);
    setForm({
      invoiceNumber: nextInvoiceNumber,
      inquiryId: "",
      clientName: "",
      clientEmail: "",
      clientWhatsapp: "",
      clientAddress: "",
      serviceName: services[0]?.name || "Wedding Photography",
      eventDate: "",
      issueDate: todayIso(),
      dueDate: plusDaysIso(7),
      items: [
        {
          id: `item-${Date.now()}`,
          title: services[0]?.name || "Paket Fotografi",
          description: services[0]?.tagline || "",
          qty: 1,
          unitPrice: parseDefaultServicePrice(services[0]?.price),
        },
      ],
      discount: 0,
      taxPercent: 0,
      paidAmount: 0,
      status: "sent",
      paymentMethod: `Transfer ${settings?.bankName || "Bank"}`,
      notes:
        settings?.invoiceTerms ||
        "Down payment (DP) 30% diperlukan untuk mengunci tanggal. Pelunasan maksimal H-3 sebelum acara.",
    });
    setBuilderOpen(true);
  };

  const openEditBuilder = (inv: Invoice) => {
    setEditingInvoice(inv);
    setForm({
      invoiceNumber: inv.invoiceNumber,
      inquiryId: inv.inquiryId || "",
      clientName: inv.clientName,
      clientEmail: inv.clientEmail || "",
      clientWhatsapp: inv.clientWhatsapp,
      clientAddress: inv.clientAddress || "",
      serviceName: inv.serviceName,
      eventDate: inv.eventDate || "",
      issueDate: inv.issueDate,
      dueDate: inv.dueDate,
      items: inv.items.length > 0 ? inv.items : [{ id: `item-${Date.now()}`, title: inv.serviceName, description: "", qty: 1, unitPrice: inv.total }],
      discount: inv.discount,
      taxPercent: inv.taxPercent,
      paidAmount: inv.paidAmount,
      status: inv.status,
      paymentMethod: inv.paymentMethod || `Transfer ${settings?.bankName || "Bank"}`,
      notes: inv.notes || "",
    });
    setBuilderOpen(true);
  };

  const handleSelectCrmClient = (inqId: string) => {
    const found = inquiries.find((i) => i.id === inqId);
    if (!found) {
      setForm((prev) => ({ ...prev, inquiryId: "" }));
      return;
    }
    const matchedSrv = services.find((s) =>
      s.name.toLowerCase().includes(found.service.toLowerCase())
    );
    const estPrice =
      found.estimatedValue && found.estimatedValue > 0
        ? found.estimatedValue
        : parseDefaultServicePrice(matchedSrv?.price);

    setForm((prev) => ({
      ...prev,
      inquiryId: found.id,
      clientName: found.name,
      clientEmail: found.email || "",
      clientWhatsapp: found.whatsapp,
      clientAddress: found.eventLocation || "",
      serviceName: found.service,
      eventDate: found.eventDate || "",
      items: [
        {
          id: `item-${Date.now()}`,
          title: found.service,
          description: matchedSrv?.tagline || "",
          qty: 1,
          unitPrice: estPrice,
        },
      ],
    }));
  };

  const handleAddItem = (presetService?: Service) => {
    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `item-${Date.now()}-${prev.items.length}`,
          title: presetService ? presetService.name : "",
          description: presetService ? presetService.tagline : "",
          qty: 1,
          unitPrice: presetService ? parseDefaultServicePrice(presetService.price) : 500000,
        },
      ],
    }));
  };

  const handleSaveInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.items.length === 0) {
      showToast("error", "Tambahkan minimal 1 item layanan.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        inquiryId: form.inquiryId || undefined,
        items: form.items.map((it) => ({
          ...it,
          qty: Math.max(1, Number(it.qty) || 1),
          unitPrice: Math.max(0, Number(it.unitPrice) || 0),
        })),
        discount: Math.max(0, Number(form.discount) || 0),
        taxPercent: Math.max(0, Number(form.taxPercent) || 0),
        paidAmount: Math.max(0, Number(form.paidAmount) || 0),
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
            ? `Invoice ${data.data.invoiceNumber} diperbarui.`
            : `Invoice ${data.data.invoiceNumber} berhasil dibuat${autoCreateJobOnSave ? " & dijadwalkan ke Job Board!" : "!"}`
        );
        setBuilderOpen(false);
        setPreviewInvoice(data.data);
        await onRefresh();
      } else {
        showToast("error", data.error || "Gagal menyimpan invoice.");
      }
    } catch (err) {
      showToast("error", (err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkPaid = async (inv: Invoice) => {
    const res = await fetch("/api/invoices", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: inv.id,
        paidAmount: inv.total,
        status: "paid",
      }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast("success", `${inv.invoiceNumber} ditandai LUNAS.`);
      if (previewInvoice?.id === inv.id) setPreviewInvoice(data.data);
      await onRefresh();
    } else {
      showToast("error", "Gagal memperbarui status pembayaran.");
    }
  };

  const handleDeleteInvoice = async (inv: Invoice) => {
    if (!confirm(`Hapus invoice ${inv.invoiceNumber} (${inv.clientName})?`)) return;
    const res = await fetch(`/api/invoices?id=${inv.id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast("success", `Invoice ${inv.invoiceNumber} dihapus.`);
      if (previewInvoice?.id === inv.id) setPreviewInvoice(null);
      await onRefresh();
    } else {
      showToast("error", "Gagal menghapus invoice.");
    }
  };

  const buildWhatsappInvoiceUrl = (inv: Invoice) => {
    const remaining = Math.max(0, inv.total - inv.paidAmount);
    const bankLine = settings?.bankAccountNumber
      ? `\n\nRekening Pembayaran:\n${settings.bankName || "Bank"} - ${settings.bankAccountNumber}\na.n. ${settings.bankAccountHolder || settings.studioName}`
      : "";
    const text = `Halo Kak ${inv.clientName},\n\nBerikut ringkasan Invoice dari *${settings?.studioName || "DELAPAN BELAS."}*:\n• No. Invoice: *${inv.invoiceNumber}*\n• Layanan: ${inv.serviceName}\n• Total Tagihan: *${formatRupiah(inv.total)}*\n• Sudah Dibayar: ${formatRupiah(inv.paidAmount)}\n• Sisa Tagihan: *${formatRupiah(remaining)}*\n• Jatuh Tempo: ${inv.dueDate}${bankLine}\n\nTerima kasih telah mempercayakan momen berharga bersama kami.`;
    return `https://wa.me/${normalizeWaNumber(inv.clientWhatsapp)}?text=${encodeURIComponent(text)}`;
  };

  const openImportModal = () => {
    setImportDrafts([]);
    setImportWarnings([]);
    setImportModalOpen(true);
  };

  const handleDownloadCsvTemplate = () => {
    const blob = new Blob([CSV_INVOICE_TEMPLATE], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "template-import-invoice-delapanbelas.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleParseImportFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setParsingImport(true);
    setImportWarnings([]);
    try {
      const formData = new FormData();
      Array.from(fileList).forEach((f) => formData.append("files", f));

      const res = await fetch("/api/invoices/import", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setImportDrafts((prev) => [...prev, ...(data.drafts || [])]);
        setImportWarnings(data.warnings || []);
        if ((data.drafts || []).length > 0) {
          showToast(
            "success",
            `Berhasil membaca ${data.drafts.length} invoice. Silakan periksa sebelum disimpan.`
          );
        } else if ((data.warnings || []).length > 0) {
          showToast("error", data.warnings[0]);
        }
      } else {
        showToast("error", data.error || "Gagal membaca file import.");
      }
    } catch (err) {
      showToast("error", (err as Error).message);
    } finally {
      setParsingImport(false);
      e.target.value = "";
    }
  };

  const handleCommitImport = async () => {
    if (importDrafts.length === 0) {
      showToast("error", "Belum ada data invoice yang siap diimport.");
      return;
    }
    setCommittingImport(true);
    try {
      const res = await fetch("/api/invoices/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          duplicateMode,
          invoices: importDrafts,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(
          "success",
          `Import selesai: ${data.createdCount} baru, ${data.updatedCount} diperbarui, ${data.skippedCount} dilewati.`
        );
        setImportModalOpen(false);
        setImportDrafts([]);
        await onRefresh();
      } else {
        showToast("error", data.error || "Gagal menyimpan data import.");
      }
    } catch (err) {
      showToast("error", (err as Error).message);
    } finally {
      setCommittingImport(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/10 dark:border-white/10">
        <div>
          <span className="text-[10px] uppercase tracking-[0.25em] font-mono text-forest block mb-1">
            Billing & Penagihan Studio
          </span>
          <h1 className="font-serif text-3xl font-light text-noir-900 dark:text-offwhite">
            Invoice & Pembayaran Klien
          </h1>
          <p className="text-xs text-noir-500 dark:text-noir-400 mt-1">
            Buat invoice profesional, catat DP atau pelunasan, cetak ke PDF, dan kirim ringkasan tagihan ke WhatsApp klien.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openImportModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-black/15 dark:border-white/15 hover:border-forest text-xs uppercase tracking-[0.12em] font-medium transition-colors rounded-sm"
          >
            <Upload size={14} />
            <span>Import Invoice Lama</span>
          </button>
          <button
            type="button"
            onClick={openNewBuilder}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-forest text-white text-xs uppercase tracking-[0.15em] font-medium hover:bg-forest-light transition-colors rounded-sm"
          >
            <Plus size={15} />
            <span>Buat Invoice Baru</span>
          </button>
        </div>
      </div>

      {/* Finance Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm">
          <span className="text-[10px] font-mono uppercase text-noir-400 block">Total Nilai Invoice</span>
          <span className="font-serif text-2xl text-noir-900 dark:text-offwhite block mt-1">
            {formatRupiah(metrics.totalBilled)}
          </span>
        </div>
        <div className="p-4 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm">
          <span className="text-[10px] font-mono uppercase text-noir-400 block">Dana Masuk (Paid/DP)</span>
          <span className="font-serif text-2xl text-emerald-600 dark:text-emerald-400 block mt-1">
            {formatRupiah(metrics.totalPaid)}
          </span>
        </div>
        <div className="p-4 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm">
          <span className="text-[10px] font-mono uppercase text-noir-400 block">Sisa Tagihan</span>
          <span className="font-serif text-2xl text-amber-600 dark:text-amber-400 block mt-1">
            {formatRupiah(metrics.outstanding)}
          </span>
        </div>
        <div className="p-4 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm">
          <span className="text-[10px] font-mono uppercase text-noir-400 block">Invoice Lunas</span>
          <span className="font-serif text-2xl text-noir-900 dark:text-offwhite block mt-1">
            {metrics.paidCount} / {metrics.activeCount}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 p-3.5 rounded-sm">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "all", label: "Semua" },
            { id: "draft", label: "Draft" },
            { id: "sent", label: "Terkirim" },
            { id: "partial_paid", label: "DP / Cicilan" },
            { id: "paid", label: "Lunas" },
            { id: "overdue", label: "Jatuh Tempo" },
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`px-3 py-1.5 text-[11px] font-mono uppercase rounded-sm transition-colors ${
                statusFilter === st.id
                  ? "bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900"
                  : "bg-offwhite-alt dark:bg-noir-950 text-noir-500 hover:text-noir-900 dark:hover:text-white"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-noir-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari no. invoice / nama klien..."
            className="w-full pl-8 pr-3 py-1.5 bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 text-xs rounded-sm focus:outline-none focus:border-forest"
          />
        </div>
      </div>

      {/* Invoices List */}
      {filteredInvoices.length === 0 ? (
        <div className="p-10 text-center bg-white dark:bg-noir-900 border border-dashed border-black/15 dark:border-white/15 rounded-sm space-y-3">
          <FileText size={28} className="mx-auto text-noir-400" />
          <p className="text-sm text-noir-500">Belum ada invoice yang tercatat.</p>
          <button
            type="button"
            onClick={openNewBuilder}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-forest text-white text-xs rounded-sm"
          >
            <Plus size={14} />
            <span>Buat Invoice Pertama</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredInvoices.map((inv) => {
            const meta = STATUS_META[inv.status] || STATUS_META.draft;
            const remaining = Math.max(0, inv.total - inv.paidAmount);
            const linkedJob = jobs.find((j) => j.invoiceId === inv.id);

            return (
              <div
                key={inv.id}
                className="p-5 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-semibold text-forest">
                      {inv.invoiceNumber}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-mono uppercase rounded border ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    {linkedJob && (
                      <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-forest/10 text-forest">
                        Job: {linkedJob.eventDate}
                      </span>
                    )}
                    <h3 className="font-serif text-lg text-noir-900 dark:text-offwhite">
                      {inv.clientName}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-noir-500 dark:text-noir-400">
                    <span>{inv.serviceName}</span>
                    {inv.eventDate && <span>Acara: {inv.eventDate}</span>}
                    <span>Terbit: {inv.issueDate}</span>
                    <span>Jatuh Tempo: {inv.dueDate}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="sm:text-right">
                    <div className="text-sm font-mono font-semibold text-noir-900 dark:text-offwhite">
                      {formatRupiah(inv.total)}
                    </div>
                    <div className="text-[11px] font-mono text-noir-400">
                      {remaining === 0 ? (
                        <span className="text-emerald-600 dark:text-emerald-400">Lunas</span>
                      ) : (
                        <span>Sisa: {formatRupiah(remaining)}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewInvoice(inv)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 hover:bg-forest hover:text-white text-xs rounded-sm transition-colors"
                    >
                      <Eye size={13} />
                      <span>Preview / PDF</span>
                    </button>

                    {inv.status !== "paid" && inv.status !== "cancelled" && (
                      <button
                        type="button"
                        onClick={() => handleMarkPaid(inv)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-emerald-600/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white text-xs rounded-sm transition-colors"
                        title="Tandai Lunas"
                      >
                        <CheckCircle2 size={13} />
                        <span>Lunaskan</span>
                      </button>
                    )}

                    {!linkedJob && inv.status !== "cancelled" && (
                      <button
                        type="button"
                        onClick={() => setJobModalInvoice(inv)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-black/20 dark:border-white/20 hover:border-forest text-noir-700 dark:text-noir-200 hover:text-forest text-xs rounded-sm transition-colors"
                        title="Buat Job & Schedule dari invoice ini (menggunakan tanggal acara)"
                      >
                        <CalendarPlus size={13} />
                        <span>Buat Job</span>
                      </button>
                    )}

                    <a
                      href={buildWhatsappInvoiceUrl(inv)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-forest/40 text-forest hover:bg-forest hover:text-white text-xs rounded-sm transition-colors"
                      title="Kirim tagihan ke WhatsApp"
                    >
                      <MessageSquare size={13} />
                      <span>WA</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => openEditBuilder(inv)}
                      className="p-1.5 border border-black/15 dark:border-white/15 hover:border-forest rounded-sm"
                      title="Edit Invoice"
                    >
                      <Edit size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteInvoice(inv)}
                      className="p-1.5 text-red-500 hover:text-red-700"
                      title="Hapus Invoice"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* BUILDER MODAL */}
      {builderOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setBuilderOpen(false)}
        >
          <div
            className="w-full max-w-4xl bg-white dark:bg-noir-900 border border-black/15 dark:border-white/15 rounded-sm p-6 space-y-6 my-auto max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-black/10 dark:border-white/10">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-forest block">
                  Invoice Builder
                </span>
                <h2 className="font-serif text-2xl text-noir-900 dark:text-offwhite">
                  {editingInvoice ? `Edit ${editingInvoice.invoiceNumber}` : "Buat Invoice Baru"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                className="p-1.5 text-noir-400 hover:text-noir-900 dark:hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveInvoice} className="space-y-6">
              {/* Step 1: Pilih dari CRM atau Isi Klien */}
              <div className="p-4 bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 rounded-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-medium text-noir-900 dark:text-offwhite">
                    1. Data Klien & Tanggal
                  </span>
                  {inquiries.length > 0 && (
                    <select
                      value={form.inquiryId}
                      onChange={(e) => handleSelectCrmClient(e.target.value)}
                      className="bg-white dark:bg-noir-900 border border-forest/40 text-xs px-3 py-1.5 rounded-sm focus:outline-none"
                    >
                      <option value="">-- Ambil otomatis dari Klien CRM --</option>
                      {inquiries.map((inq) => (
                        <option key={inq.id} value={inq.id}>
                          {inq.name} ({inq.service})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                      Nomor Invoice *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.invoiceNumber}
                      onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })}
                      className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-mono rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                      Tanggal Terbit *
                    </label>
                    <input
                      required
                      type="date"
                      value={form.issueDate}
                      onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                      className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                      Jatuh Tempo *
                    </label>
                    <input
                      required
                      type="date"
                      value={form.dueDate}
                      onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                      className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                      Nama Klien *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.clientName}
                      onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                      className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
                      placeholder="Nama klien / instansi"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                      WhatsApp Klien *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.clientWhatsapp}
                      onChange={(e) => setForm({ ...form, clientWhatsapp: e.target.value })}
                      className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
                      placeholder="+628..."
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                      Email Klien
                    </label>
                    <input
                      type="email"
                      value={form.clientEmail}
                      onChange={(e) => setForm({ ...form, clientEmail: e.target.value })}
                      className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                      Kategori Layanan Utama *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.serviceName}
                      onChange={(e) => setForm({ ...form, serviceName: e.target.value })}
                      className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                      Tanggal Acara
                    </label>
                    <input
                      type="text"
                      value={form.eventDate}
                      onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                      className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
                      placeholder="Mis. 20 Agustus 2026"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                      Lokasi / Alamat Klien
                    </label>
                    <input
                      type="text"
                      value={form.clientAddress}
                      onChange={(e) => setForm({ ...form, clientAddress: e.target.value })}
                      className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Rincian Item */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-noir-900 dark:text-offwhite">
                    2. Rincian Item Tagihan
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddItem()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-[11px] rounded-sm"
                  >
                    <Plus size={13} />
                    <span>Tambah Baris</span>
                  </button>
                </div>

                {/* Quick Add Service Chips */}
                {services.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-mono text-noir-400 mr-1">
                      Tambah cepat paket:
                    </span>
                    {services.slice(0, 6).map((srv) => (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => handleAddItem(srv)}
                        className="px-2 py-1 text-[10px] bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 hover:border-forest rounded-sm transition-colors"
                      >
                        + {srv.name}
                      </button>
                    ))}
                  </div>
                )}

                <div className="space-y-2.5">
                  {form.items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="p-3 bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 rounded-sm grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                    >
                      <div className="sm:col-span-4">
                        <label className="text-[9px] font-mono uppercase text-noir-400 block mb-1">
                          Nama Item / Paket *
                        </label>
                        <input
                          required
                          type="text"
                          value={item.title}
                          onChange={(e) => {
                            const next = [...form.items];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setForm({ ...form, items: next });
                          }}
                          className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-2.5 py-1.5 text-xs rounded-sm"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="text-[9px] font-mono uppercase text-noir-400 block mb-1">
                          Keterangan
                        </label>
                        <input
                          type="text"
                          value={item.description || ""}
                          onChange={(e) => {
                            const next = [...form.items];
                            next[idx] = { ...next[idx], description: e.target.value };
                            setForm({ ...form, items: next });
                          }}
                          placeholder="Durasi / cetak / dll"
                          className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-2.5 py-1.5 text-xs rounded-sm"
                        />
                      </div>
                      <div className="sm:col-span-1">
                        <label className="text-[9px] font-mono uppercase text-noir-400 block mb-1">
                          Qty
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={item.qty}
                          onChange={(e) => {
                            const next = [...form.items];
                            next[idx] = { ...next[idx], qty: Number(e.target.value) || 1 };
                            setForm({ ...form, items: next });
                          }}
                          className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-2 py-1.5 text-xs rounded-sm"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="text-[9px] font-mono uppercase text-noir-400 block mb-1">
                          Harga Satuan (Rp)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={25000}
                          value={item.unitPrice}
                          onChange={(e) => {
                            const next = [...form.items];
                            next[idx] = {
                              ...next[idx],
                              unitPrice: Number(e.target.value) || 0,
                            };
                            setForm({ ...form, items: next });
                          }}
                          className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-2.5 py-1.5 text-xs font-mono rounded-sm"
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          disabled={form.items.length <= 1}
                          onClick={() =>
                            setForm({
                              ...form,
                              items: form.items.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-1.5 text-red-500 hover:text-red-700 disabled:opacity-30"
                          title="Hapus baris"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step 3: Pembayaran & Ringkasan */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-7 space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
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
                        className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-mono rounded-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                        Pajak (%)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={form.taxPercent}
                        onChange={(e) =>
                          setForm({ ...form, taxPercent: Number(e.target.value) || 0 })
                        }
                        className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-mono rounded-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                        DP / Terbayar (Rp)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={50000}
                        value={form.paidAmount}
                        onChange={(e) =>
                          setForm({ ...form, paidAmount: Number(e.target.value) || 0 })
                        }
                        className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-mono rounded-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                        Status Invoice
                      </label>
                      <select
                        value={form.status}
                        onChange={(e) =>
                          setForm({ ...form, status: e.target.value as InvoiceStatus })
                        }
                        className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
                      >
                        <option value="draft">Draft</option>
                        <option value="sent">Terkirim</option>
                        <option value="partial_paid">DP / Cicilan</option>
                        <option value="paid">Lunas</option>
                        <option value="overdue">Jatuh Tempo</option>
                        <option value="cancelled">Dibatalkan</option>
                      </select>
                    </div>
                    <div className="col-span-1 sm:col-span-2">
                      <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                        Metode Pembayaran
                      </label>
                      <input
                        type="text"
                        value={form.paymentMethod}
                        onChange={(e) =>
                          setForm({ ...form, paymentMethod: e.target.value })
                        }
                        className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                      Syarat & Catatan Pembayaran
                    </label>
                    <textarea
                      rows={3}
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
                    />
                  </div>
                </div>

                {/* Live Total Box */}
                <div className="md:col-span-5 p-4 bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 rounded-sm flex flex-col justify-between space-y-3">
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-forest font-mono text-[10px] uppercase pb-2 border-b border-black/10 dark:border-white/10">
                      <Wallet size={13} />
                      <span>Ringkasan Nominal</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-noir-500">Subtotal</span>
                      <span className="font-mono">{formatRupiah(liveTotals.subtotal)}</span>
                    </div>
                    {liveTotals.discount > 0 && (
                      <div className="flex justify-between text-red-600">
                        <span>Diskon</span>
                        <span className="font-mono">-{formatRupiah(liveTotals.discount)}</span>
                      </div>
                    )}
                    {liveTotals.taxAmount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-noir-500">Pajak ({form.taxPercent}%)</span>
                        <span className="font-mono">{formatRupiah(liveTotals.taxAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t border-black/10 dark:border-white/10 font-semibold text-sm">
                      <span>Total Tagihan</span>
                      <span className="font-mono">{formatRupiah(liveTotals.total)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                      <span>Sudah Dibayar / DP</span>
                      <span className="font-mono">{formatRupiah(liveTotals.paid)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-black/10 dark:border-white/10 font-semibold text-amber-700 dark:text-amber-400">
                      <span>Sisa Tagihan</span>
                      <span className="font-mono">{formatRupiah(liveTotals.remaining)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-black/10 dark:border-white/10">
                {!editingInvoice ? (
                  <label className="inline-flex items-center gap-2 text-xs text-noir-700 dark:text-noir-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoCreateJobOnSave}
                      onChange={(e) => setAutoCreateJobOnSave(e.target.checked)}
                      className="accent-forest"
                    />
                    <span>Otomatis buat Job &amp; Schedule sesuai tanggal acara</span>
                  </label>
                ) : (
                  <div />
                )}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setBuilderOpen(false)}
                    className="px-4 py-2 text-xs border border-black/15 dark:border-white/15 rounded-sm"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-forest text-white text-xs uppercase tracking-wider rounded-sm hover:bg-forest-light disabled:opacity-60"
                  >
                    <Check size={14} />
                    <span>{submitting ? "Menyimpan..." : "Simpan & Lihat Invoice"}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PREVIEW & PRINTABLE PDF MODAL */}
      {previewInvoice && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto invoice-modal-backdrop"
          onClick={() => setPreviewInvoice(null)}
        >
          <div
            className="w-full max-w-3xl bg-white text-noir-900 rounded-sm shadow-2xl overflow-hidden my-auto invoice-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Non-printable Action Bar */}
            <div className="no-print px-6 py-3 bg-noir-900 text-offwhite flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono">
                Preview Invoice • {previewInvoice.invoiceNumber}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {previewInvoice.status !== "paid" && (
                  <button
                    type="button"
                    onClick={() => handleMarkPaid(previewInvoice)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs rounded-sm"
                  >
                    <CheckCircle2 size={13} />
                    <span>Tandai Lunas</span>
                  </button>
                )}
                <a
                  href={buildWhatsappInvoiceUrl(previewInvoice)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-forest hover:bg-forest-light text-white text-xs rounded-sm"
                >
                  <MessageSquare size={13} />
                  <span>Kirim WA</span>
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-white text-noir-900 hover:bg-offwhite text-xs font-medium rounded-sm"
                >
                  <Printer size={13} />
                  <span>Print / Simpan PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewInvoice(null)}
                  className="p-1.5 text-noir-300 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Printable Official Invoice Document (Matches Delapan Belas PDF Template) */}
            <div className="invoice-printable-area p-8 sm:p-12 bg-white text-[#111111] font-sans">
              {/* Top Header: Delapan Belas Logo + Invoice Meta */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-10">
                <div>
                  <Image
                    src="/logo.png"
                    alt="Delapan Belas"
                    width={180}
                    height={95}
                    unoptimized
                    style={{
                      filter:
                        "brightness(0) saturate(100%) invert(18%) sepia(28%) saturate(900%) hue-rotate(62deg) brightness(92%) contrast(95%)",
                    }}
                    className="h-16 sm:h-20 w-auto object-contain"
                  />
                </div>

                <div className="sm:text-right w-full sm:w-auto sm:min-w-[270px]">
                  <h2 className="text-[26px] font-bold text-[#3f72b5] leading-none mb-4">
                    Invoice
                  </h2>
                  <table className="w-full text-[11px] text-[#222222] border-collapse">
                    <tbody>
                      <tr>
                        <td className="py-0.5 pr-6 text-left sm:text-right text-[#333333]">
                          Referensi
                        </td>
                        <td className="py-0.5 text-right font-medium">
                          {previewInvoice.invoiceNumber}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-0.5 pr-6 text-left sm:text-right text-[#333333]">
                          Tanggal
                        </td>
                        <td className="py-0.5 text-right">
                          {formatDateSlash(previewInvoice.issueDate)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-0.5 pr-6 text-left sm:text-right text-[#333333]">
                          Tgl. Jatuh Tempo
                        </td>
                        <td className="py-0.5 text-right">
                          {formatDateSlash(previewInvoice.dueDate)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Informasi Perusahaan & Tagihan Kepada */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12 mb-10 text-[11px]">
                <div>
                  <h3 className="font-bold text-[11px] text-[#111111] pb-1.5 border-b-2 border-[#111111]">
                    Informasi Perusahaan
                  </h3>
                  <div className="pt-3 space-y-0.5 text-[#333333] leading-relaxed">
                    <p className="font-bold text-[12px] text-[#3f72b5] pb-1">
                      {settings?.domain || "delapanbelas.pro"}
                    </p>
                    <p>{settings?.location || "Jl. Pd. Cikampek, E7 no 23"}</p>
                    <p>Telp: {settings?.whatsappNumber || "087889642204"}</p>
                    <p>Email: {settings?.contactEmail || "delapanbelas.pro@gmail.com"}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-[11px] text-[#111111] pb-1.5 border-b-2 border-[#111111]">
                    Tagihan Kepada
                  </h3>
                  <div className="pt-3 space-y-0.5 text-[#333333] leading-relaxed">
                    <p className="font-bold text-[12px] text-[#3f72b5] pb-1">
                      {previewInvoice.clientName}
                    </p>
                    {previewInvoice.clientAddress && (
                      <p>{previewInvoice.clientAddress}</p>
                    )}
                    {previewInvoice.clientWhatsapp && (
                      <p>Telp / WA: {previewInvoice.clientWhatsapp}</p>
                    )}
                    {previewInvoice.clientEmail && (
                      <p>Email: {previewInvoice.clientEmail}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Items Table Matching PDF Design */}
              <div className="overflow-x-auto mb-5">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#283039] text-white text-[11px] font-semibold">
                      <th className="py-2.5 px-3 w-[25%]">Produk</th>
                      <th className="py-2.5 px-3 w-[35%]">Deskripsi</th>
                      <th className="py-2.5 px-3 text-center w-[12%]">Kuantitas</th>
                      <th className="py-2.5 px-3 text-right w-[14%]">Harga</th>
                      <th className="py-2.5 px-3 text-right w-[14%]">Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewInvoice.items.map((item, idx) => (
                      <tr
                        key={item.id}
                        className={`text-[11px] text-[#222222] border-t-2 border-white ${
                          idx % 2 === 0 ? "bg-[#e9eaec]" : "bg-[#f3f4f6]"
                        }`}
                      >
                        <td className="py-2.5 px-3 align-top font-normal">
                          {item.title}
                        </td>
                        <td className="py-2.5 px-3 align-top text-[#333333]">
                          {item.description || previewInvoice.serviceName}
                        </td>
                        <td className="py-2.5 px-3 align-top text-center">
                          {item.qty}
                        </td>
                        <td className="py-2.5 px-3 align-top text-right tabular-nums">
                          {formatNumberId(item.unitPrice)}
                        </td>
                        <td className="py-2.5 px-3 align-top text-right tabular-nums">
                          {formatNumberId(item.qty * item.unitPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Subtotal & Total Block */}
              <div className="flex justify-end mb-4">
                <div className="w-full sm:w-[310px] space-y-2 text-[#111111]">
                  <div className="flex justify-between items-center text-[11px] font-bold">
                    <span>Subtotal</span>
                    <span className="tabular-nums">
                      {formatRpId(previewInvoice.subtotal)}
                    </span>
                  </div>

                  {previewInvoice.discount > 0 && (
                    <div className="flex justify-between items-center text-[11px] text-red-600">
                      <span>Diskon</span>
                      <span className="tabular-nums">
                        -{formatRpId(previewInvoice.discount)}
                      </span>
                    </div>
                  )}

                  {previewInvoice.taxPercent > 0 && (
                    <div className="flex justify-between items-center text-[11px]">
                      <span>Pajak ({previewInvoice.taxPercent}%)</span>
                      <span className="tabular-nums">
                        {formatRpId(
                          Math.round(
                            ((previewInvoice.subtotal - previewInvoice.discount) *
                              previewInvoice.taxPercent) /
                              100
                          )
                        )}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between items-baseline pt-1 text-[15px] font-bold">
                    <span className="border-b-2 border-[#111111] pb-0.5">Total</span>
                    <span className="border-b-2 border-[#111111] pb-0.5 tabular-nums">
                      {formatRpId(previewInvoice.total)}
                    </span>
                  </div>

                  {previewInvoice.paidAmount > 0 && (
                    <div className="pt-2 space-y-1 text-[11px]">
                      <div className="flex justify-between text-emerald-700">
                        <span>Sudah Dibayar (DP)</span>
                        <span className="tabular-nums">
                          {formatRpId(previewInvoice.paidAmount)}
                        </span>
                      </div>
                      <div className="flex justify-between font-bold text-[#111111]">
                        <span>Sisa Tagihan</span>
                        <span className="tabular-nums">
                          {formatRpId(
                            Math.max(0, previewInvoice.total - previewInvoice.paidAmount)
                          )}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Terbilang */}
              <div className="mb-10 text-[11px] text-[#111111]">
                <p className="font-semibold">Terbilang</p>
                <p className="text-[#222222] mt-0.5">
                  {terbilangRupiah(previewInvoice.total)}
                </p>
              </div>

              {/* Bottom Signature + Optional Bank & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-end pt-2">
                <div className="sm:col-span-7 space-y-2.5 text-[10.5px] text-[#444444]">
                  {settings?.bankAccountNumber && (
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
                  {previewInvoice.notes && (
                    <div className="leading-relaxed">
                      <p className="font-semibold text-[#111111]">Catatan:</p>
                      <p>{previewInvoice.notes}</p>
                    </div>
                  )}
                </div>

                <div className="sm:col-span-5 text-center sm:pl-12">
                  <p className="text-[11px] text-[#111111]">Dengan Hormat,</p>
                  <div className="h-20" />
                  <div>
                    <span className="inline-block border-b border-[#111111] px-2 pb-0.5 text-[11px] font-medium text-[#111111]">
                      Delapanbelas.Pro
                    </span>
                  </div>
                  <p className="text-[11px] text-[#222222] mt-0.5">Finance Dept</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* IMPORT INVOICE MODAL */}
      {importModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setImportModalOpen(false)}
        >
          <div
            className="w-full max-w-5xl bg-white dark:bg-noir-900 border border-black/15 dark:border-white/15 rounded-sm p-6 space-y-5 my-auto max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-black/10 dark:border-white/10">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-forest block">
                  Migrasi & Arsip Invoice
                </span>
                <h2 className="font-serif text-2xl text-noir-900 dark:text-offwhite">
                  Import Invoice Sebelumnya (PDF, CSV, JSON)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="p-1.5 text-noir-400 hover:text-noir-900 dark:hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {/* Step 1: Upload Zone + Template CSV */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
              <label className="md:col-span-8 border-2 border-dashed border-black/15 dark:border-white/15 hover:border-forest rounded-sm p-6 flex flex-col items-center justify-center text-center cursor-pointer bg-offwhite-alt dark:bg-noir-950 transition-colors">
                <Upload size={24} className="text-forest mb-2" />
                <span className="text-xs font-medium text-noir-900 dark:text-offwhite">
                  {parsingImport
                    ? "Sedang membaca file invoice..."
                    : "Klik untuk pilih 1 atau banyak file PDF / CSV / JSON"}
                </span>
                <span className="text-[11px] text-noir-500 mt-1">
                  Mendukung PDF invoice Delapan Belas (seperti INV-18/...), CSV dari Excel, atau JSON.
                </span>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.csv,.json,.txt"
                  disabled={parsingImport}
                  onChange={handleParseImportFiles}
                  className="hidden"
                />
              </label>

              <div className="md:col-span-4 p-4 bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 rounded-sm flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-noir-900 dark:text-offwhite">
                    <FileSpreadsheet size={15} className="text-forest" />
                    <span>Import dari Excel / Spreadsheet?</span>
                  </div>
                  <p className="text-[11px] text-noir-500 leading-relaxed">
                    Download template CSV berikut, isi daftar invoice lama Anda di Excel, lalu upload kembali di kotak sebelah kiri.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadCsvTemplate}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-forest/40 text-forest hover:bg-forest hover:text-white text-xs rounded-sm transition-colors"
                >
                  <Download size={13} />
                  <span>Download Template CSV</span>
                </button>
              </div>
            </div>

            {importWarnings.length > 0 && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-sm space-y-1">
                {importWarnings.map((w, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300">
                    <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Step 2: Review Extracted Invoices */}
            {importDrafts.length > 0 && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-medium text-noir-900 dark:text-offwhite">
                    Preview Data Terbaca ({importDrafts.length} Invoice) — Edit seperlunya sebelum disimpan:
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-noir-500">Jika no. invoice sama:</span>
                    <select
                      value={duplicateMode}
                      onChange={(e) =>
                        setDuplicateMode(e.target.value as "skip" | "overwrite")
                      }
                      className="bg-offwhite-alt dark:bg-noir-950 border border-black/15 dark:border-white/15 px-2.5 py-1 rounded-sm text-xs"
                    >
                      <option value="skip">Lewati duplikat</option>
                      <option value="overwrite">Timpa data lama</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3 max-h-[42vh] overflow-y-auto pr-1">
                  {importDrafts.map((draft, idx) => {
                    const draftTotal = draft.items.reduce(
                      (s, it) => s + it.qty * it.unitPrice,
                      0
                    ) - (draft.discount || 0);

                    return (
                      <div
                        key={idx}
                        className="p-4 bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 rounded-sm space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[10px] font-mono uppercase text-forest">
                            #{idx + 1} • Sumber: {draft.sourceFile || "File"}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setImportDrafts((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-xs text-red-500 hover:text-red-700 inline-flex items-center gap-1"
                          >
                            <Trash2 size={12} />
                            <span>Hapus Baris</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
                          <div>
                            <label className="text-[9px] font-mono uppercase text-noir-400 block mb-0.5">
                              No. Referensi
                            </label>
                            <input
                              type="text"
                              value={draft.invoiceNumber || ""}
                              placeholder="Otomatis"
                              onChange={(e) => {
                                const next = [...importDrafts];
                                next[idx] = { ...next[idx], invoiceNumber: e.target.value };
                                setImportDrafts(next);
                              }}
                              className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-2.5 py-1.5 text-xs font-mono rounded-sm"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-mono uppercase text-noir-400 block mb-0.5">
                              Nama Klien *
                            </label>
                            <input
                              type="text"
                              value={draft.clientName}
                              onChange={(e) => {
                                const next = [...importDrafts];
                                next[idx] = { ...next[idx], clientName: e.target.value };
                                setImportDrafts(next);
                              }}
                              className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-2.5 py-1.5 text-xs rounded-sm"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-mono uppercase text-noir-400 block mb-0.5">
                              WhatsApp Klien
                            </label>
                            <input
                              type="text"
                              value={draft.clientWhatsapp}
                              placeholder="Opsional (08...)"
                              onChange={(e) => {
                                const next = [...importDrafts];
                                next[idx] = { ...next[idx], clientWhatsapp: e.target.value };
                                setImportDrafts(next);
                              }}
                              className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-2.5 py-1.5 text-xs rounded-sm"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-mono uppercase text-noir-400 block mb-0.5">
                              Tanggal Terbit
                            </label>
                            <input
                              type="date"
                              value={draft.issueDate}
                              onChange={(e) => {
                                const next = [...importDrafts];
                                next[idx] = { ...next[idx], issueDate: e.target.value };
                                setImportDrafts(next);
                              }}
                              className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-2.5 py-1.5 text-xs rounded-sm"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-mono uppercase text-noir-400 block mb-0.5">
                              Jatuh Tempo
                            </label>
                            <input
                              type="date"
                              value={draft.dueDate}
                              onChange={(e) => {
                                const next = [...importDrafts];
                                next[idx] = { ...next[idx], dueDate: e.target.value };
                                setImportDrafts(next);
                              }}
                              className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-2.5 py-1.5 text-xs rounded-sm"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] font-mono uppercase text-noir-400 block mb-0.5">
                              Status Pembayaran
                            </label>
                            <select
                              value={draft.status}
                              onChange={(e) => {
                                const nextStatus = e.target.value as InvoiceStatus;
                                const next = [...importDrafts];
                                next[idx] = {
                                  ...next[idx],
                                  status: nextStatus,
                                  paidAmount:
                                    nextStatus === "paid"
                                      ? Math.max(0, draftTotal)
                                      : nextStatus === "sent" || nextStatus === "draft"
                                      ? 0
                                      : next[idx].paidAmount,
                                };
                                setImportDrafts(next);
                              }}
                              className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-2 py-1.5 text-xs rounded-sm"
                            >
                              <option value="sent">Terkirim (Belum Bayar)</option>
                              <option value="partial_paid">DP / Cicilan</option>
                              <option value="paid">Lunas</option>
                              <option value="overdue">Jatuh Tempo</option>
                              <option value="draft">Draft</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-noir-500">
                          <span className="truncate max-w-xl">
                            Item ({draft.items.length}):{" "}
                            <strong className="text-noir-800 dark:text-noir-200">
                              {draft.items.map((it) => `${it.title} (${it.qty}x)`).join(", ")}
                            </strong>
                            {draft.clientAddress ? ` • ${draft.clientAddress}` : ""}
                          </span>
                          <span className="font-mono font-semibold text-noir-900 dark:text-offwhite">
                            Total: {formatRupiah(draftTotal)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="px-4 py-2 text-xs border border-black/15 dark:border-white/15 rounded-sm"
              >
                Tutup
              </button>
              <button
                type="button"
                disabled={importDrafts.length === 0 || committingImport}
                onClick={handleCommitImport}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-forest text-white text-xs uppercase tracking-wider rounded-sm hover:bg-forest-light disabled:opacity-50"
              >
                <Check size={14} />
                <span>
                  {committingImport
                    ? "Mengimport..."
                    : `Import ${importDrafts.length} Invoice`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
      <JobFormModal
        open={Boolean(jobModalInvoice)}
        editingJob={null}
        defaultFromInvoice={jobModalInvoice}
        inquiries={inquiries}
        invoices={invoices}
        onClose={() => setJobModalInvoice(null)}
        onSaved={onRefresh}
        showToast={showToast}
      />
    </div>
  );
}
