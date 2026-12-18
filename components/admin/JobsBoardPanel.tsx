"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Kanban,
  List,
  Plus,
  Search,
  Trash2,
  User,
} from "lucide-react";
import { Inquiry, Invoice, JobPriority, JobStage, StudioJob } from "@/lib/types";
import JobFormModal from "./JobFormModal";

interface JobsBoardPanelProps {
  jobs: StudioJob[];
  inquiries: Inquiry[];
  invoices?: Invoice[];
  onRefresh: () => Promise<void> | void;
  onOpenCalendar?: () => void;
  showToast: (type: "success" | "error", message: string) => void;
}

const STAGES: {
  id: JobStage;
  title: string;
  accent: string;
  pillClass: string;
}[] = [
  {
    id: "todo",
    title: "Persiapan (To-Do)",
    accent: "border-t-stone-400",
    pillClass: "bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
  },
  {
    id: "in_progress",
    title: "Hari-H / Eksekusi",
    accent: "border-t-sky-500",
    pillClass: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300",
  },
  {
    id: "editing",
    title: "Editing & Retouch",
    accent: "border-t-purple-500",
    pillClass: "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300",
  },
  {
    id: "review",
    title: "Review Klien",
    accent: "border-t-amber-500",
    pillClass: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  },
  {
    id: "done",
    title: "Selesai / Terkirim",
    accent: "border-t-emerald-600",
    pillClass: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
];

const PRIORITY_BADGE: Record<JobPriority, { label: string; cls: string }> = {
  low: {
    label: "Low",
    cls: "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400",
  },
  medium: {
    label: "Medium",
    cls: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  },
  high: {
    label: "High",
    cls: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  },
  urgent: {
    label: "Urgent",
    cls: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  },
};

export default function JobsBoardPanel({
  jobs,
  inquiries,
  invoices = [],
  onRefresh,
  onOpenCalendar,
  showToast,
}: JobsBoardPanelProps) {
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [draggingJobId, setDraggingJobId] = useState<string | null>(null);
  const [syncingInvoices, setSyncingInvoices] = useState(false);

  const unsyncedInvoicesCount = useMemo(() => {
    const linked = new Set(jobs.map((j) => j.invoiceId).filter(Boolean));
    return invoices.filter(
      (inv) => inv.status !== "cancelled" && !linked.has(inv.id)
    ).length;
  }, [invoices, jobs]);

  const handleSyncFromInvoices = async () => {
    setSyncingInvoices(true);
    try {
      const res = await fetch("/api/jobs/sync-invoices", { method: "POST" });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.createdCount > 0) {
          showToast(
            "success",
            `${data.createdCount} job berhasil dibuat dari Invoice (menggunakan tanggal acara masing-masing)!`
          );
          await onRefresh();
        } else {
          showToast("success", "Semua invoice aktif sudah memiliki Job & Schedule.");
        }
      } else {
        showToast("error", data.error || "Gagal sinkronisasi dari invoice.");
      }
    } catch (err) {
      showToast("error", (err as Error).message);
    } finally {
      setSyncingInvoices(false);
    }
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<StudioJob | null>(null);
  const [defaultStage, setDefaultStage] = useState<JobStage>("todo");

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      if (categoryFilter !== "all" && job.category !== categoryFilter) return false;
      if (priorityFilter !== "all" && job.priority !== priorityFilter) return false;
      if (!q) return true;
      return (
        job.title.toLowerCase().includes(q) ||
        job.clientName.toLowerCase().includes(q) ||
        (job.assignee || "").toLowerCase().includes(q) ||
        (job.location || "").toLowerCase().includes(q)
      );
    });
  }, [jobs, searchQuery, categoryFilter, priorityFilter]);

  const stats = useMemo(() => {
    const active = jobs.filter((j) => j.stage !== "done").length;
    const editing = jobs.filter((j) => j.stage === "editing" || j.stage === "review").length;
    const urgent = jobs.filter((j) => j.priority === "urgent" && j.stage !== "done").length;
    const done = jobs.filter((j) => j.stage === "done").length;
    return { active, editing, urgent, done };
  }, [jobs]);

  const openCreateInStage = (stage: JobStage = "todo") => {
    setEditingJob(null);
    setDefaultStage(stage);
    setModalOpen(true);
  };

  const openEditJob = (job: StudioJob) => {
    setEditingJob(job);
    setDefaultStage(job.stage);
    setModalOpen(true);
  };

  const handleStageChange = async (job: StudioJob, nextStage: JobStage) => {
    if (job.stage === nextStage) return;
    const res = await fetch("/api/jobs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: job.id, stage: nextStage }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast("success", `"${job.title}" dipindahkan.`);
      await onRefresh();
    } else {
      showToast("error", data.error || "Gagal memindahkan job.");
    }
  };

  const handleDeleteJob = async (job: StudioJob) => {
    if (!confirm(`Hapus job "${job.title}"?`)) return;
    const res = await fetch(`/api/jobs?id=${job.id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast("success", `Job "${job.title}" dihapus.`);
      await onRefresh();
    } else {
      showToast("error", "Gagal menghapus job.");
    }
  };

  const stepStage = (job: StudioJob, dir: -1 | 1) => {
    const idx = STAGES.findIndex((s) => s.id === job.stage);
    const nextIdx = idx + dir;
    if (nextIdx >= 0 && nextIdx < STAGES.length) {
      handleStageChange(job, STAGES[nextIdx].id);
    }
  };

  return (
    <div className="space-y-6 max-w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/10 dark:border-white/10">
        <div>
          <span className="text-[10px] uppercase tracking-[0.25em] font-mono text-forest block mb-1">
            Project Management & Production Tracker
          </span>
          <h1 className="font-serif text-3xl font-light text-noir-900 dark:text-offwhite">
            List Job & Alur Produksi
          </h1>
          <p className="text-xs text-noir-500 dark:text-noir-400 mt-1">
            Kelola antrean pekerjaan dari persiapan, eksekusi hari-H, editing, review klien, hingga serah terima hasil akhir.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {invoices.length > 0 && (
            <button
              type="button"
              disabled={syncingInvoices}
              onClick={handleSyncFromInvoices}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-forest/40 text-forest hover:bg-forest hover:text-white text-xs uppercase tracking-[0.12em] rounded-sm transition-colors disabled:opacity-60"
            >
              <FileText size={14} />
              <span>
                {syncingInvoices
                  ? "Menarik Invoice..."
                  : unsyncedInvoicesCount > 0
                  ? `Tarik dari Invoice (${unsyncedInvoicesCount})`
                  : "Sinkron Invoice"}
              </span>
            </button>
          )}
          {onOpenCalendar && (
            <button
              type="button"
              onClick={onOpenCalendar}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-black/15 dark:border-white/15 hover:border-forest text-xs uppercase tracking-[0.12em] rounded-sm transition-colors"
            >
              <Calendar size={14} />
              <span>Lihat Kalender</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => openCreateInStage("todo")}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-forest text-white text-xs uppercase tracking-[0.15em] font-medium hover:bg-forest-light transition-colors rounded-sm"
          >
            <Plus size={15} />
            <span>Tambah Job Baru</span>
          </button>
        </div>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm">
          <span className="text-[10px] font-mono uppercase text-noir-400 block">Job Aktif</span>
          <span className="font-serif text-2xl text-noir-900 dark:text-offwhite block mt-1">
            {stats.active}
          </span>
        </div>
        <div className="p-4 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm">
          <span className="text-[10px] font-mono uppercase text-noir-400 block">Editing & Review</span>
          <span className="font-serif text-2xl text-purple-600 dark:text-purple-400 block mt-1">
            {stats.editing}
          </span>
        </div>
        <div className="p-4 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm">
          <span className="text-[10px] font-mono uppercase text-noir-400 block">Prioritas Urgent</span>
          <span className="font-serif text-2xl text-red-600 dark:text-red-400 block mt-1">
            {stats.urgent}
          </span>
        </div>
        <div className="p-4 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm">
          <span className="text-[10px] font-mono uppercase text-noir-400 block">Selesai Terkirim</span>
          <span className="font-serif text-2xl text-emerald-600 dark:text-emerald-400 block mt-1">
            {stats.done}
          </span>
        </div>
      </div>

      {/* Toolbar: View Toggle + Search + Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 p-3.5 rounded-sm">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-noir-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul job, nama klien, atau PIC..."
              className="w-full pl-8 pr-3 py-1.5 bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 text-xs rounded-sm focus:outline-none focus:border-forest"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 text-xs px-2.5 py-1.5 rounded-sm"
          >
            <option value="all">Semua Kategori</option>
            <option value="Shooting">Shooting</option>
            <option value="Meeting">Meeting</option>
            <option value="Editing">Editing</option>
            <option value="Delivery">Delivery</option>
            <option value="Other">Lainnya</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 text-xs px-2.5 py-1.5 rounded-sm"
          >
            <option value="all">Semua Prioritas</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className="flex items-center gap-1 bg-offwhite-alt dark:bg-noir-950 p-1 rounded-sm border border-black/10 dark:border-white/10 self-start">
          <button
            type="button"
            onClick={() => setViewMode("kanban")}
            className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs rounded-sm transition-colors ${
              viewMode === "kanban"
                ? "bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 font-medium"
                : "text-noir-500"
            }`}
          >
            <Kanban size={13} />
            <span>Board</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs rounded-sm transition-colors ${
              viewMode === "list"
                ? "bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 font-medium"
                : "text-noir-500"
            }`}
          >
            <List size={13} />
            <span>List</span>
          </button>
        </div>
      </div>

      {/* KANBAN BOARD VIEW */}
      {viewMode === "kanban" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-start">
          {STAGES.map((stage, stageIdx) => {
            const colJobs = filteredJobs.filter((j) => j.stage === stage.id);

            return (
              <div
                key={stage.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedId = e.dataTransfer.getData("text/plain") || draggingJobId;
                  const target = jobs.find((j) => j.id === droppedId);
                  if (target) handleStageChange(target, stage.id);
                  setDraggingJobId(null);
                }}
                className={`bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 border-t-4 ${stage.accent} rounded-sm p-3 space-y-3 min-h-[340px]`}
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-2 min-w-0">
                    <h3 className="text-xs font-semibold text-noir-900 dark:text-offwhite truncate">
                      {stage.title}
                    </h3>
                    <span className="px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded">
                      {colJobs.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCreateInStage(stage.id)}
                    className="p-1 text-noir-400 hover:text-forest"
                    title={`Tambah job di ${stage.title}`}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {colJobs.length === 0 ? (
                  <div className="py-8 text-center text-[11px] text-noir-400 border border-dashed border-black/10 dark:border-white/10 rounded-sm">
                    Kosong — tarik kartu ke sini atau klik +
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {colJobs.map((job) => {
                      const doneChk = (job.checklist || []).filter((c) => c.done).length;
                      const totalChk = (job.checklist || []).length;
                      const prio = PRIORITY_BADGE[job.priority] || PRIORITY_BADGE.medium;

                      return (
                        <div
                          key={job.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData("text/plain", job.id);
                            setDraggingJobId(job.id);
                          }}
                          onClick={() => openEditJob(job)}
                          className="p-3 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 hover:border-forest rounded-sm shadow-sm space-y-2.5 cursor-pointer transition-all"
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 bg-forest/10 text-forest rounded">
                              {job.category}
                            </span>
                            <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded ${prio.cls}`}>
                              {prio.label}
                            </span>
                          </div>

                          <div>
                            <h4 className="text-xs font-semibold text-noir-900 dark:text-offwhite leading-snug">
                              {job.title}
                            </h4>
                            <p className="text-[11px] text-noir-500 mt-0.5">{job.clientName}</p>
                          </div>

                          <div className="space-y-1 text-[10px] text-noir-500 font-mono">
                            <div className="flex items-center gap-1.5">
                              <Calendar size={11} />
                              <span>{job.eventDate}</span>
                              {job.deadline && (
                                <span className="text-amber-600 dark:text-amber-400">
                                  • DL {job.deadline}
                                </span>
                              )}
                            </div>
                            {job.assignee && (
                              <div className="flex items-center gap-1.5">
                                <User size={11} />
                                <span className="truncate">{job.assignee}</span>
                              </div>
                            )}
                          </div>

                          {totalChk > 0 && (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[10px] font-mono text-noir-400">
                                <span className="inline-flex items-center gap-1">
                                  <CheckSquare size={11} />
                                  Tugas
                                </span>
                                <span>
                                  {doneChk}/{totalChk}
                                </span>
                              </div>
                              <div className="w-full h-1.5 bg-offwhite-alt dark:bg-noir-950 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-forest transition-all"
                                  style={{ width: `${Math.round((doneChk / totalChk) * 100)}%` }}
                                />
                              </div>
                            </div>
                          )}

                          {/* Quick Card Footer Controls */}
                          <div
                            className="flex items-center justify-between pt-2 border-t border-black/5 dark:border-white/5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={stageIdx === 0}
                                onClick={() => stepStage(job, -1)}
                                className="p-1 border border-black/10 dark:border-white/10 rounded-sm disabled:opacity-30 hover:border-forest"
                                title="Mundur tahap"
                              >
                                <ChevronLeft size={12} />
                              </button>
                              <button
                                type="button"
                                disabled={stageIdx === STAGES.length - 1}
                                onClick={() => stepStage(job, 1)}
                                className="p-1 border border-black/10 dark:border-white/10 rounded-sm disabled:opacity-30 hover:border-forest"
                                title="Lanjut tahap berikutnya"
                              >
                                <ChevronRight size={12} />
                              </button>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {job.deliverableUrl && (
                                <a
                                  href={job.deliverableUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1 text-forest hover:underline"
                                  title="Buka Link Hasil"
                                >
                                  <ExternalLink size={12} />
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteJob(job)}
                                className="p-1 text-red-500 hover:text-red-700"
                                title="Hapus Job"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* LIST VIEW */}
      {viewMode === "list" && (
        <div className="bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm overflow-x-auto">
          {filteredJobs.length === 0 ? (
            <div className="p-10 text-center text-sm text-noir-500">
              Belum ada job pada filter ini.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-black/10 dark:border-white/10 bg-offwhite-alt dark:bg-noir-950 text-[10px] font-mono uppercase text-noir-500">
                  <th className="py-3 px-4">Job & Klien</th>
                  <th className="py-3 px-3">Kategori</th>
                  <th className="py-3 px-3">Schedule</th>
                  <th className="py-3 px-3">Deadline</th>
                  <th className="py-3 px-3">PIC</th>
                  <th className="py-3 px-3">Prioritas</th>
                  <th className="py-3 px-3">Checklist</th>
                  <th className="py-3 px-3">Tahap</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/5">
                {filteredJobs.map((job) => {
                  const doneChk = (job.checklist || []).filter((c) => c.done).length;
                  const totalChk = (job.checklist || []).length;
                  const prio = PRIORITY_BADGE[job.priority] || PRIORITY_BADGE.medium;

                  return (
                    <tr
                      key={job.id}
                      onClick={() => openEditJob(job)}
                      className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] cursor-pointer"
                    >
                      <td className="py-3 px-4">
                        <p className="font-medium text-noir-900 dark:text-offwhite">
                          {job.title}
                        </p>
                        <p className="text-[11px] text-noir-500">{job.clientName}</p>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px]">{job.category}</td>
                      <td className="py-3 px-3 font-mono text-[11px]">{job.eventDate}</td>
                      <td className="py-3 px-3 font-mono text-[11px]">{job.deadline || "-"}</td>
                      <td className="py-3 px-3 text-[11px]">{job.assignee || "-"}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 text-[10px] font-mono rounded ${prio.cls}`}>
                          {prio.label}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px]">
                        {totalChk > 0 ? `${doneChk}/${totalChk}` : "-"}
                      </td>
                      <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={job.stage}
                          onChange={(e) =>
                            handleStageChange(job, e.target.value as JobStage)
                          }
                          className="bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 text-[11px] px-2 py-1 rounded-sm"
                        >
                          {STAGES.map((st) => (
                            <option key={st.id} value={st.id}>
                              {st.title}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td
                        className="py-3 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleDeleteJob(job)}
                          className="p-1 text-red-500 hover:text-red-700"
                          title="Hapus Job"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      <JobFormModal
        open={modalOpen}
        editingJob={editingJob}
        defaultStage={defaultStage}
        inquiries={inquiries}
        invoices={invoices}
        onClose={() => setModalOpen(false)}
        onSaved={onRefresh}
        showToast={showToast}
      />
    </div>
  );
}
