"use client";

import React, { useEffect, useState } from "react";
import { Check, Plus, Trash2, X } from "lucide-react";
import {
  Inquiry,
  Invoice,
  JobCategory,
  JobChecklistItem,
  JobPriority,
  JobStage,
  StudioJob,
} from "@/lib/types";
import {
  buildJobFromInvoiceData,
  DEFAULT_JOB_CHECKLIST_LABELS,
} from "@/lib/jobFromInvoice";

interface JobFormModalProps {
  open: boolean;
  editingJob: StudioJob | null;
  defaultDate?: string;
  defaultStage?: JobStage;
  defaultFromInvoice?: Invoice | null;
  inquiries: Inquiry[];
  invoices?: Invoice[];
  onClose: () => void;
  onSaved: () => Promise<void> | void;
  showToast: (type: "success" | "error", message: string) => void;
}

const DEFAULT_PHOTO_CHECKLIST = DEFAULT_JOB_CHECKLIST_LABELS;

export default function JobFormModal({
  open,
  editingJob,
  defaultDate,
  defaultStage = "todo",
  defaultFromInvoice = null,
  inquiries,
  invoices = [],
  onClose,
  onSaved,
  showToast,
}: JobFormModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [newChecklistText, setNewChecklistText] = useState("");

  const [form, setForm] = useState({
    title: "",
    clientName: "",
    clientWhatsapp: "",
    inquiryId: "",
    invoiceId: "",
    category: "Shooting" as JobCategory,
    eventDate: defaultDate || new Date().toISOString().split("T")[0],
    startTime: "09:00",
    endTime: "16:00",
    deadline: "",
    location: "",
    stage: defaultStage as JobStage,
    priority: "medium" as JobPriority,
    assignee: "Tim Delapan Belas",
    deliverableUrl: "",
    notes: "",
    checklist: [] as JobChecklistItem[],
  });

  useEffect(() => {
    if (!open) return;
    if (editingJob) {
      setForm({
        title: editingJob.title,
        clientName: editingJob.clientName,
        clientWhatsapp: editingJob.clientWhatsapp || "",
        inquiryId: editingJob.inquiryId || "",
        invoiceId: editingJob.invoiceId || "",
        category: editingJob.category || "Shooting",
        eventDate: editingJob.eventDate,
        startTime: editingJob.startTime || "09:00",
        endTime: editingJob.endTime || "16:00",
        deadline: editingJob.deadline || "",
        location: editingJob.location || "",
        stage: editingJob.stage || "todo",
        priority: editingJob.priority || "medium",
        assignee: editingJob.assignee || "Tim Delapan Belas",
        deliverableUrl: editingJob.deliverableUrl || "",
        notes: editingJob.notes || "",
        checklist: editingJob.checklist || [],
      });
    } else if (defaultFromInvoice) {
      const built = buildJobFromInvoiceData(defaultFromInvoice);
      setForm({
        title: built.title,
        clientName: built.clientName,
        clientWhatsapp: built.clientWhatsapp || "",
        inquiryId: built.inquiryId || "",
        invoiceId: built.invoiceId || "",
        category: built.category,
        eventDate: built.eventDate,
        startTime: built.startTime || "09:00",
        endTime: built.endTime || "16:00",
        deadline: built.deadline || "",
        location: built.location || "",
        stage: defaultStage,
        priority: built.priority,
        assignee: built.assignee || "Tim Delapan Belas",
        deliverableUrl: built.deliverableUrl || "",
        notes: built.notes || "",
        checklist: built.checklist,
      });
    } else {
      const today = defaultDate || new Date().toISOString().split("T")[0];
      setForm({
        title: "",
        clientName: "",
        clientWhatsapp: "",
        inquiryId: "",
        invoiceId: "",
        category: "Shooting",
        eventDate: today,
        startTime: "09:00",
        endTime: "16:00",
        deadline: "",
        location: "",
        stage: defaultStage,
        priority: "medium",
        assignee: "Tim Delapan Belas",
        deliverableUrl: "",
        notes: "",
        checklist: DEFAULT_PHOTO_CHECKLIST.map((label, idx) => ({
          id: `chk-${Date.now()}-${idx}`,
          label,
          done: false,
        })),
      });
    }
    setNewChecklistText("");
  }, [open, editingJob, defaultDate, defaultStage, defaultFromInvoice]);

  if (!open) return null;

  const handleSelectCrmClient = (inqId: string) => {
    const found = inquiries.find((i) => i.id === inqId);
    if (!found) {
      setForm((prev) => ({ ...prev, inquiryId: "" }));
      return;
    }
    const isoMatch = found.eventDate?.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
    setForm((prev) => ({
      ...prev,
      inquiryId: found.id,
      clientName: found.name,
      clientWhatsapp: found.whatsapp || "",
      title: prev.title || `${found.service} - ${found.name}`,
      location: prev.location || found.eventLocation || "",
      eventDate: isoMatch || prev.eventDate,
    }));
  };

  const handleSelectInvoice = (invId: string) => {
    const found = invoices.find((i) => i.id === invId);
    if (!found) {
      setForm((prev) => ({ ...prev, invoiceId: "" }));
      return;
    }
    const built = buildJobFromInvoiceData(found);
    setForm((prev) => ({
      ...prev,
      invoiceId: found.id,
      inquiryId: found.inquiryId || prev.inquiryId,
      title: built.title,
      clientName: built.clientName,
      clientWhatsapp: built.clientWhatsapp || "",
      category: built.category,
      eventDate: built.eventDate,
      location: built.location || "",
      priority: built.priority,
      notes: built.notes || "",
    }));
  };

  const handleAddChecklistItem = () => {
    const txt = newChecklistText.trim();
    if (!txt) return;
    setForm((prev) => ({
      ...prev,
      checklist: [
        ...prev.checklist,
        { id: `chk-${Date.now()}`, label: txt, done: false },
      ],
    }));
    setNewChecklistText("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        inquiryId: form.inquiryId || undefined,
        invoiceId: form.invoiceId || undefined,
      };
      const res = await fetch("/api/jobs", {
        method: editingJob ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingJob ? { id: editingJob.id, ...payload } : payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(
          "success",
          editingJob
            ? `Job "${data.data.title}" diperbarui.`
            : `Schedule & Job "${data.data.title}" berhasil dibuat!`
        );
        onClose();
        await onSaved();
      } else {
        showToast("error", data.error || "Gagal menyimpan schedule / job.");
      }
    } catch (err) {
      showToast("error", (err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white dark:bg-noir-900 border border-black/15 dark:border-white/15 rounded-sm p-6 space-y-5 my-auto max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-black/10 dark:border-white/10">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-forest block">
              Schedule & Project Management
            </span>
            <h2 className="font-serif text-2xl text-noir-900 dark:text-offwhite">
              {editingJob ? `Edit: ${editingJob.title}` : "Tambah Schedule / Job Baru"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-noir-400 hover:text-noir-900 dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Quick Invoice & CRM Pickers */}
          {(invoices.length > 0 || inquiries.length > 0) && (
            <div className="p-3 bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 rounded-sm grid grid-cols-1 sm:grid-cols-2 gap-3">
              {invoices.length > 0 && (
                <div>
                  <span className="text-[10px] font-mono uppercase text-forest block mb-1">
                    Ambil dari Invoice (Otomatis Tanggal Acara)
                  </span>
                  <select
                    value={form.invoiceId}
                    onChange={(e) => handleSelectInvoice(e.target.value)}
                    className="w-full bg-white dark:bg-noir-900 border border-forest/40 text-xs px-3 py-1.5 rounded-sm"
                  >
                    <option value="">-- Pilih Invoice / Input Manual --</option>
                    {invoices.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        {inv.invoiceNumber} — {inv.clientName} (
                        {inv.eventDate ? `Acara: ${inv.eventDate}` : `Terbit: ${inv.issueDate}`})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {inquiries.length > 0 && (
                <div>
                  <span className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                    Atau Hubungkan ke Klien CRM
                  </span>
                  <select
                    value={form.inquiryId}
                    onChange={(e) => handleSelectCrmClient(e.target.value)}
                    className="w-full bg-white dark:bg-noir-900 border border-black/15 dark:border-white/15 text-xs px-3 py-1.5 rounded-sm"
                  >
                    <option value="">-- Pilih Klien CRM / Input Manual --</option>
                    {inquiries.map((inq) => (
                      <option key={inq.id} value={inq.id}>
                        {inq.name} ({inq.service})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Core Job & Schedule Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                Judul Pekerjaan / Agenda Schedule *
              </label>
              <input
                required
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Contoh: Prewedding Raka & Nadia / Meeting Konsep / Editing Wisuda"
                className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm focus:outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                Nama Klien / Instansi *
              </label>
              <input
                required
                type="text"
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                placeholder="Contoh: PT. Inspira / Raka & Nadia"
                className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                WhatsApp Klien
              </label>
              <input
                type="text"
                value={form.clientWhatsapp}
                onChange={(e) => setForm({ ...form, clientWhatsapp: e.target.value })}
                placeholder="08..."
                className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                Jenis Agenda *
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as JobCategory })
                }
                className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
              >
                <option value="Shooting">Shooting / Liputan</option>
                <option value="Meeting">Meeting / Konsultasi</option>
                <option value="Editing">Editing & Post-Production</option>
                <option value="Delivery">Delivery / Penyerahan Hasil</option>
                <option value="Other">Lainnya</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                Tanggal Schedule / Acara *
              </label>
              <input
                required
                type="date"
                value={form.eventDate}
                onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                  Jam Mulai
                </label>
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                  Jam Selesai
                </label>
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                Deadline Hasil Akhir
              </label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                Lokasi / Tempat
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Karawang / Bandung / Studio"
                className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                PIC / Fotografer Bertugas
              </label>
              <input
                type="text"
                value={form.assignee}
                onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                placeholder="Contoh: Rifal + Asisten"
                className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                Tahap Pekerjaan (Board)
              </label>
              <select
                value={form.stage}
                onChange={(e) => setForm({ ...form, stage: e.target.value as JobStage })}
                className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
              >
                <option value="todo">Persiapan (To-Do)</option>
                <option value="in_progress">Hari-H / Shooting</option>
                <option value="editing">Editing & Retouch</option>
                <option value="review">Review Klien</option>
                <option value="done">Selesai / Terkirim</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                Prioritas
              </label>
              <select
                value={form.priority}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value as JobPriority })
                }
                className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
                Link Hasil / Google Drive / Galeri (Opsional)
              </label>
              <input
                type="url"
                value={form.deliverableUrl}
                onChange={(e) => setForm({ ...form, deliverableUrl: e.target.value })}
                placeholder="https://drive.google.com/..."
                className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
              />
            </div>
          </div>

          {/* Interactive Checklist */}
          <div className="p-4 bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 rounded-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-noir-900 dark:text-offwhite">
                Checklist Tugas ({form.checklist.filter((c) => c.done).length}/
                {form.checklist.length})
              </span>
              {form.checklist.length === 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      checklist: DEFAULT_PHOTO_CHECKLIST.map((label, idx) => ({
                        id: `chk-${Date.now()}-${idx}`,
                        label,
                        done: false,
                      })),
                    }))
                  }
                  className="text-[11px] text-forest hover:underline"
                >
                  + Isi Checklist Standar Produksi
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              {form.checklist.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 bg-white dark:bg-noir-900 px-3 py-1.5 rounded-sm border border-black/5 dark:border-white/5"
                >
                  <label className="flex items-center gap-2.5 text-xs cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={(e) => {
                        const next = [...form.checklist];
                        next[idx] = { ...next[idx], done: e.target.checked };
                        setForm({ ...form, checklist: next });
                      }}
                      className="accent-forest"
                    />
                    <span
                      className={
                        item.done
                          ? "line-through text-noir-400"
                          : "text-noir-800 dark:text-noir-200"
                      }
                    >
                      {item.label}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        checklist: form.checklist.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-noir-400 hover:text-red-500 p-1"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newChecklistText}
                onChange={(e) => setNewChecklistText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddChecklistItem();
                  }
                }}
                placeholder="Tambah item tugas baru..."
                className="flex-1 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-3 py-1.5 text-xs rounded-sm"
              />
              <button
                type="button"
                onClick={handleAddChecklistItem}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs rounded-sm"
              >
                <Plus size={13} />
                <span>Tambah</span>
              </button>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-mono uppercase text-noir-400 block mb-1">
              Catatan Produksi / Brief Klien
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Detail equipment, konsep warna, request khusus klien..."
              className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs rounded-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-black/10 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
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
              <span>{submitting ? "Menyimpan..." : "Simpan Schedule / Job"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
