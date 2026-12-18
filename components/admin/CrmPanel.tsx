"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  FileText,
  MapPin,
  MessageSquare,
  NotebookPen,
  Plus,
  Search,
  Trash2,
  UserPlus,
  X,
  Check,
  Clock,
  Wallet,
} from "lucide-react";
import { Inquiry, Invoice, Service } from "@/lib/types";

interface CrmPanelProps {
  inquiries: Inquiry[];
  invoices: Invoice[];
  services: Service[];
  onRefresh: () => Promise<void> | void;
  onCreateInvoiceFromLead: (lead: Inquiry) => void;
  showToast: (type: "success" | "error", message: string) => void;
}

const STAGES: {
  id: Inquiry["status"];
  label: string;
  shortLabel: string;
  badgeClass: string;
}[] = [
  {
    id: "new",
    label: "Lead Baru",
    shortLabel: "Baru",
    badgeClass:
      "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  },
  {
    id: "contacted",
    label: "Sedang Follow-Up",
    shortLabel: "Follow-Up",
    badgeClass:
      "bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
  },
  {
    id: "quoted",
    label: "Penawaran / Invoice",
    shortLabel: "Penawaran",
    badgeClass:
      "bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800",
  },
  {
    id: "confirmed",
    label: "Booking Terkonfirmasi",
    shortLabel: "Booked",
    badgeClass:
      "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  },
  {
    id: "completed",
    label: "Proyek Selesai",
    shortLabel: "Selesai",
    badgeClass:
      "bg-neutral-200 text-neutral-800 border-neutral-300 dark:bg-neutral-800 dark:text-neutral-200 dark:border-neutral-700",
  },
  {
    id: "archived",
    label: "Arsip",
    shortLabel: "Arsip",
    badgeClass:
      "bg-stone-100 text-stone-500 border-stone-200 dark:bg-stone-900 dark:text-stone-400 dark:border-stone-800",
  },
];

const formatRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const normalizeWaNumber = (raw: string) => {
  const digits = (raw || "").replace(/[^0-9]/g, "");
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  return digits;
};

export default function CrmPanel({
  inquiries,
  invoices,
  services,
  onRefresh,
  onCreateInvoiceFromLead,
  showToast,
}: CrmPanelProps) {
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  // Add / Edit CRM Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Inquiry | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formState, setFormState] = useState({
    name: "",
    email: "",
    whatsapp: "",
    service: services[0]?.name || "Wedding Photography",
    eventDate: "",
    eventLocation: "",
    budget: "",
    message: "",
    status: "new" as Inquiry["status"],
    estimatedValue: 0,
    followUpDate: "",
    notes: "",
  });

  const stageCounts = useMemo(() => {
    const map: Record<string, number> = { all: inquiries.length };
    for (const st of STAGES) map[st.id] = 0;
    for (const inq of inquiries) {
      map[inq.status] = (map[inq.status] || 0) + 1;
    }
    return map;
  }, [inquiries]);

  const totalPipelineValue = useMemo(
    () =>
      inquiries
        .filter((i) => i.status !== "archived")
        .reduce((sum, i) => sum + (i.estimatedValue || 0), 0),
    [inquiries]
  );

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (stageFilter !== "all" && inq.status !== stageFilter) return false;
      if (!q) return true;
      return (
        inq.name.toLowerCase().includes(q) ||
        inq.service.toLowerCase().includes(q) ||
        inq.whatsapp.toLowerCase().includes(q) ||
        inq.email.toLowerCase().includes(q) ||
        (inq.eventLocation || "").toLowerCase().includes(q) ||
        (inq.notes || "").toLowerCase().includes(q)
      );
    });
  }, [inquiries, stageFilter, searchQuery]);

  const openAddModal = () => {
    setEditingLead(null);
    setFormState({
      name: "",
      email: "",
      whatsapp: "",
      service: services[0]?.name || "Wedding Photography",
      eventDate: "",
      eventLocation: "",
      budget: "Konsultasi",
      message: "Klien ditambahkan manual melalui CRM Admin.",
      status: "contacted",
      estimatedValue: 0,
      followUpDate: new Date().toISOString().split("T")[0],
      notes: "",
    });
    setModalOpen(true);
  };

  const openEditModal = (inq: Inquiry) => {
    setEditingLead(inq);
    setFormState({
      name: inq.name,
      email: inq.email,
      whatsapp: inq.whatsapp,
      service: inq.service,
      eventDate: inq.eventDate || "",
      eventLocation: inq.eventLocation || "",
      budget: inq.budget || "",
      message: inq.message || "",
      status: inq.status,
      estimatedValue: inq.estimatedValue || 0,
      followUpDate: inq.followUpDate || "",
      notes: inq.notes || "",
    });
    setModalOpen(true);
  };

  const handleQuickStageChange = async (id: string, status: Inquiry["status"]) => {
    setSavingId(id);
    try {
      const res = await fetch("/api/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast("success", "Tahap klien berhasil diperbarui.");
        await onRefresh();
      } else {
        showToast("error", data.error || "Gagal memperbarui tahap.");
      }
    } catch (err) {
      showToast("error", (err as Error).message);
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...formState,
        estimatedValue: Number(formState.estimatedValue) || 0,
        email: formState.email.trim() || "client@delapanbelas.pro",
      };

      const res = await fetch("/api/inquiries", {
        method: editingLead ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingLead ? { id: editingLead.id, ...payload } : payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(
          "success",
          editingLead ? "Data & catatan CRM diperbarui." : "Klien baru berhasil ditambahkan ke CRM."
        );
        setModalOpen(false);
        await onRefresh();
      } else {
        showToast("error", data.error || data.errors?.[0]?.message || "Gagal menyimpan data klien.");
      }
    } catch (err) {
      showToast("error", (err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (inq: Inquiry) => {
    if (!confirm(`Hapus data klien "${inq.name}" dari CRM?`)) return;
    const res = await fetch(`/api/inquiries?id=${inq.id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast("success", `Klien "${inq.name}" dihapus.`);
      await onRefresh();
    } else {
      showToast("error", "Gagal menghapus data klien.");
    }
  };

  const buildWhatsappLink = (inq: Inquiry) => {
    const wa = normalizeWaNumber(inq.whatsapp);
    const greeting = `Halo Kak ${inq.name}, kami dari Delapan Belas Studio menindaklanjuti konsultasi untuk layanan ${inq.service}${
      inq.eventDate && inq.eventDate !== "TBD" ? ` pada tanggal ${inq.eventDate}` : ""
    }. Apakah ada waktu untuk kami bantu rincikan paket & ketersediaannya?`;
    return `https://wa.me/${wa}?text=${encodeURIComponent(greeting)}`;
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/10 dark:border-white/10">
        <div>
          <span className="text-[10px] uppercase tracking-[0.25em] font-mono text-forest block mb-1">
            Customer Relationship Management
          </span>
          <h1 className="font-serif text-3xl font-light text-noir-900 dark:text-offwhite">
            CRM & Pipeline Klien
          </h1>
          <p className="text-xs text-noir-500 dark:text-noir-400 mt-1">
            Pantau setiap calon klien dari chat masuk hingga deal, catat hasil diskusi, dan langsung terbitkan invoice.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-forest text-white text-xs uppercase tracking-[0.15em] font-medium hover:bg-forest-light transition-colors rounded-sm shrink-0"
        >
          <UserPlus size={15} />
          <span>Tambah Klien Baru</span>
        </button>
      </div>

      {/* Pipeline Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        <button
          type="button"
          onClick={() => setStageFilter("all")}
          className={`p-3 border text-left rounded-sm transition-all ${
            stageFilter === "all"
              ? "border-noir-900 bg-noir-900 text-offwhite dark:border-offwhite dark:bg-offwhite dark:text-noir-900"
              : "bg-white dark:bg-noir-900 border-black/10 dark:border-white/10 hover:border-forest/40"
          }`}
        >
          <span className="text-[10px] uppercase font-mono opacity-75 block">Semua</span>
          <span className="font-serif text-2xl font-normal">{stageCounts.all}</span>
        </button>

        {STAGES.map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => setStageFilter(st.id)}
            className={`p-3 border text-left rounded-sm transition-all ${
              stageFilter === st.id
                ? "border-forest bg-forest text-white"
                : "bg-white dark:bg-noir-900 border-black/10 dark:border-white/10 hover:border-forest/40"
            }`}
          >
            <span className="text-[10px] uppercase font-mono opacity-80 block truncate">
              {st.shortLabel}
            </span>
            <span className="font-serif text-2xl font-normal">{stageCounts[st.id] || 0}</span>
          </button>
        ))}
      </div>

      {/* Search + Pipeline Value Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 p-3.5 rounded-sm">
        <div className="relative flex-1">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-noir-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama klien, nomor WA, paket layanan, lokasi, atau catatan..."
            className="w-full pl-9 pr-3 py-2 bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 text-xs rounded-sm focus:outline-none focus:border-forest"
          />
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-offwhite-alt dark:bg-noir-950 border border-black/5 dark:border-white/10 rounded-sm shrink-0">
          <Wallet size={14} className="text-forest" />
          <span className="text-[11px] font-mono text-noir-500">Estimasi Pipeline Aktif:</span>
          <span className="text-xs font-mono font-semibold text-noir-900 dark:text-offwhite">
            {formatRupiah(totalPipelineValue)}
          </span>
        </div>
      </div>

      {/* Client Cards */}
      {filteredInquiries.length === 0 ? (
        <div className="p-10 text-center bg-white dark:bg-noir-900 border border-dashed border-black/15 dark:border-white/15 rounded-sm space-y-3">
          <p className="text-sm text-noir-500">
            Belum ada data klien pada filter ini.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-forest text-white text-xs rounded-sm"
          >
            <Plus size={14} />
            <span>Tambah Klien Manual</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredInquiries.map((inq) => {
            const stageMeta = STAGES.find((s) => s.id === inq.status) || STAGES[0];
            const relatedInvoices = invoices.filter(
              (inv) =>
                inv.inquiryId === inq.id ||
                (inv.clientWhatsapp &&
                  normalizeWaNumber(inv.clientWhatsapp) === normalizeWaNumber(inq.whatsapp))
            );

            return (
              <div
                key={inq.id}
                className="p-5 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm shadow-sm space-y-4"
              >
                {/* Top Row */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-serif text-xl font-normal text-noir-900 dark:text-offwhite">
                        {inq.name}
                      </h3>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-mono uppercase rounded border ${stageMeta.badgeClass}`}
                      >
                        {stageMeta.label}
                      </span>
                      <span className="px-2 py-0.5 text-[10px] font-mono bg-forest/10 text-forest rounded">
                        {inq.service}
                      </span>
                      {relatedInvoices.length > 0 && (
                        <span className="px-2 py-0.5 text-[10px] font-mono bg-black/5 dark:bg-white/10 text-noir-700 dark:text-noir-200 rounded">
                          {relatedInvoices.length} Invoice
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-noir-500 dark:text-noir-400">
                      <span>WA: {inq.whatsapp}</span>
                      {inq.email && <span>Email: {inq.email}</span>}
                      <span>Masuk: {new Date(inq.createdAt).toLocaleDateString("id-ID")}</span>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={inq.status}
                      disabled={savingId === inq.id}
                      onChange={(e) =>
                        handleQuickStageChange(inq.id, e.target.value as Inquiry["status"])
                      }
                      aria-label={`Ubah tahap ${inq.name}`}
                      className="bg-offwhite-alt dark:bg-noir-950 border border-black/15 dark:border-white/15 text-xs px-2.5 py-1.5 rounded-sm focus:outline-none focus:border-forest"
                    >
                      {STAGES.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => openEditModal(inq)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-black/15 dark:border-white/15 hover:border-forest text-xs rounded-sm transition-colors"
                    >
                      <NotebookPen size={13} />
                      <span>Catatan CRM</span>
                    </button>

                    <a
                      href={buildWhatsappLink(inq)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-forest/40 text-forest hover:bg-forest hover:text-white text-xs rounded-sm transition-colors"
                    >
                      <MessageSquare size={13} />
                      <span>WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => onCreateInvoiceFromLead(inq)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 hover:bg-forest hover:text-white text-xs rounded-sm transition-colors"
                    >
                      <FileText size={13} />
                      <span>Buat Invoice</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(inq)}
                      className="p-1.5 text-red-500 hover:text-red-700 transition-colors"
                      title="Hapus klien"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-black/5 dark:border-white/5 text-xs">
                  <div className="flex items-start gap-2">
                    <Calendar size={13} className="text-noir-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[10px] font-mono uppercase text-noir-400 block">
                        Tanggal Acara
                      </span>
                      <span className="text-noir-800 dark:text-noir-200">
                        {inq.eventDate || "Belum ditentukan"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin size={13} className="text-noir-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[10px] font-mono uppercase text-noir-400 block">
                        Lokasi
                      </span>
                      <span className="text-noir-800 dark:text-noir-200">
                        {inq.eventLocation || "Belum ditentukan"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Wallet size={13} className="text-noir-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[10px] font-mono uppercase text-noir-400 block">
                        Estimasi Deal
                      </span>
                      <span className="text-noir-900 dark:text-offwhite font-medium">
                        {inq.estimatedValue && inq.estimatedValue > 0
                          ? formatRupiah(inq.estimatedValue)
                          : inq.budget || "Konsultasi"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock size={13} className="text-noir-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[10px] font-mono uppercase text-noir-400 block">
                        Jadwal Follow-Up
                      </span>
                      <span className="text-noir-800 dark:text-noir-200">
                        {inq.followUpDate || "-"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Message & Internal CRM Notes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 bg-offwhite-alt dark:bg-noir-950 border-l-2 border-noir-300 dark:border-noir-700 text-xs text-noir-600 dark:text-noir-300">
                    <span className="text-[9px] font-mono uppercase text-noir-400 block mb-1">
                      Pesan Awal Klien
                    </span>
                    <p className="leading-relaxed">&ldquo;{inq.message}&rdquo;</p>
                  </div>

                  <div
                    onClick={() => openEditModal(inq)}
                    className="p-3 bg-offwhite-alt dark:bg-noir-950 border-l-2 border-forest text-xs text-noir-700 dark:text-noir-200 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  >
                    <span className="text-[9px] font-mono uppercase text-forest block mb-1">
                      Catatan Internal Tim (Klik untuk edit)
                    </span>
                    <p className="leading-relaxed">
                      {inq.notes ? (
                        inq.notes
                      ) : (
                        <span className="italic text-noir-400">
                          Belum ada catatan follow-up. Klik di sini untuk menulis ringkasan negosiasi...
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Edit CRM Klien */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-white dark:bg-noir-900 border border-black/15 dark:border-white/15 rounded-sm p-6 space-y-5 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-black/10 dark:border-white/10">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-forest block">
                  {editingLead ? "Update CRM Klien" : "Tambah Klien Baru"}
                </span>
                <h2 className="font-serif text-2xl text-noir-900 dark:text-offwhite">
                  {editingLead ? editingLead.name : "Data Klien & Prospek"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-noir-400 hover:text-noir-900 dark:hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                    Nama Lengkap *
                  </label>
                  <input
                    required
                    type="text"
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-forest"
                    placeholder="Contoh: Raka & Dinda"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                    Nomor WhatsApp *
                  </label>
                  <input
                    required
                    type="text"
                    value={formState.whatsapp}
                    onChange={(e) => setFormState({ ...formState, whatsapp: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-forest"
                    placeholder="+62812..."
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-forest"
                    placeholder="klien@email.com"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                    Layanan Diminati *
                  </label>
                  <input
                    required
                    type="text"
                    list="crm-services-list"
                    value={formState.service}
                    onChange={(e) => setFormState({ ...formState, service: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-forest"
                  />
                  <datalist id="crm-services-list">
                    {services.map((s) => (
                      <option key={s.id} value={s.name} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                    Tanggal Acara
                  </label>
                  <input
                    type="text"
                    value={formState.eventDate}
                    onChange={(e) => setFormState({ ...formState, eventDate: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-forest"
                    placeholder="Contoh: 2026-06-14 atau Juni 2026"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                    Lokasi Acara
                  </label>
                  <input
                    type="text"
                    value={formState.eventLocation}
                    onChange={(e) =>
                      setFormState({ ...formState, eventLocation: e.target.value })
                    }
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-forest"
                    placeholder="Karawang / Bandung / Jakarta"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                    Tahap Pipeline
                  </label>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState({ ...formState, status: e.target.value as Inquiry["status"] })
                    }
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-forest"
                  >
                    {STAGES.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                    Estimasi Nilai Deal (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    value={formState.estimatedValue}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        estimatedValue: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-forest"
                    placeholder="3500000"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                    Target Follow-Up Berikutnya
                  </label>
                  <input
                    type="date"
                    value={formState.followUpDate}
                    onChange={(e) =>
                      setFormState({ ...formState, followUpDate: e.target.value })
                    }
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-forest"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                    Info Budget / Catatan Singkat
                  </label>
                  <input
                    type="text"
                    value={formState.budget}
                    onChange={(e) => setFormState({ ...formState, budget: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-forest"
                    placeholder="Mis. Request 2 fotografer"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                  Catatan Internal CRM (Hasil Diskusi / Permintaan Khusus)
                </label>
                <textarea
                  rows={3}
                  value={formState.notes}
                  onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
                  className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-forest"
                  placeholder="Catat hasil telpon/WA, preferensi moodboard, request jam kerja, dll..."
                />
              </div>

              {!editingLead && (
                <div>
                  <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                    Pesan / Kebutuhan Klien
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-forest"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs border border-black/15 dark:border-white/15 rounded-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-forest text-white text-xs uppercase tracking-wider rounded-sm hover:bg-forest-light disabled:opacity-60"
                >
                  <Check size={14} />
                  <span>{submitting ? "Menyimpan..." : "Simpan Data CRM"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
