"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit,
  MapPin,
  MessageSquare,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import { Inquiry, Invoice, JobCategory, StudioJob } from "@/lib/types";
import JobFormModal from "./JobFormModal";

interface ScheduleCalendarPanelProps {
  jobs: StudioJob[];
  inquiries: Inquiry[];
  invoices?: Invoice[];
  onRefresh: () => Promise<void> | void;
  showToast: (type: "success" | "error", message: string) => void;
}

const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const WEEKDAYS_ID = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const CATEGORY_STYLE: Record<JobCategory, string> = {
  Shooting: "bg-forest text-white border-forest",
  Meeting: "bg-sky-600 text-white border-sky-600",
  Editing: "bg-purple-600 text-white border-purple-600",
  Delivery: "bg-amber-600 text-white border-amber-600",
  Other: "bg-neutral-600 text-white border-neutral-600",
};

const pad2 = (n: number) => String(n).padStart(2, "0");

const toIsoDate = (y: number, m: number, d: number) =>
  `${y}-${pad2(m + 1)}-${pad2(d)}`;

export default function ScheduleCalendarPanel({
  jobs,
  inquiries,
  invoices = [],
  onRefresh,
  showToast,
}: ScheduleCalendarPanelProps) {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(
    toIsoDate(now.getFullYear(), now.getMonth(), now.getDate())
  );
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Shared Job/Schedule Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<StudioJob | null>(null);
  const [modalDefaultDate, setModalDefaultDate] = useState(selectedDate);

  const todayIso = toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());

  const filteredJobs = useMemo(() => {
    return jobs.filter(
      (j) => categoryFilter === "all" || j.category === categoryFilter
    );
  }, [jobs, categoryFilter]);

  const jobsByDate = useMemo(() => {
    const map = new Map<string, StudioJob[]>();
    for (const j of filteredJobs) {
      const list = map.get(j.eventDate) || [];
      list.push(j);
      map.set(j.eventDate, list);
    }
    return map;
  }, [filteredJobs]);

  // Build 42-day (6-week) calendar grid starting Monday
  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const jsDay = firstOfMonth.getDay(); // 0=Sun..6=Sat
    const mondayOffset = jsDay === 0 ? 6 : jsDay - 1;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: {
      iso: string;
      day: number;
      inCurrentMonth: boolean;
    }[] = [];

    const prevMonthLastDay = new Date(viewYear, viewMonth, 0).getDate();
    for (let i = mondayOffset - 1; i >= 0; i--) {
      const d = prevMonthLastDay - i;
      const prevDate = new Date(viewYear, viewMonth - 1, d);
      cells.push({
        iso: toIsoDate(prevDate.getFullYear(), prevDate.getMonth(), d),
        day: d,
        inCurrentMonth: false,
      });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        iso: toIsoDate(viewYear, viewMonth, d),
        day: d,
        inCurrentMonth: true,
      });
    }

    const totalCells = cells.length <= 35 ? 35 : 42;
    let nextDay = 1;
    while (cells.length < totalCells) {
      const nextDate = new Date(viewYear, viewMonth + 1, nextDay);
      cells.push({
        iso: toIsoDate(nextDate.getFullYear(), nextDate.getMonth(), nextDay),
        day: nextDay,
        inCurrentMonth: false,
      });
      nextDay++;
    }

    return cells;
  }, [viewYear, viewMonth]);

  const selectedDayJobs = useMemo(
    () => jobsByDate.get(selectedDate) || [],
    [jobsByDate, selectedDate]
  );

  const upcomingJobs = useMemo(() => {
    return filteredJobs
      .filter((j) => j.eventDate >= todayIso && j.stage !== "done")
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate))
      .slice(0, 6);
  }, [filteredJobs, todayIso]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const openCreateOnDate = (isoDate: string) => {
    setSelectedDate(isoDate);
    setEditingJob(null);
    setModalDefaultDate(isoDate);
    setModalOpen(true);
  };

  const openEditJob = (job: StudioJob) => {
    setEditingJob(job);
    setModalDefaultDate(job.eventDate);
    setModalOpen(true);
  };

  const handleDeleteJob = async (job: StudioJob) => {
    if (!confirm(`Hapus jadwal "${job.title}" (${job.eventDate})?`)) return;
    const res = await fetch(`/api/jobs?id=${job.id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok && data.success) {
      showToast("success", "Jadwal berhasil dihapus.");
      await onRefresh();
    } else {
      showToast("error", "Gagal menghapus jadwal.");
    }
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/10 dark:border-white/10">
        <div>
          <span className="text-[10px] uppercase tracking-[0.25em] font-mono text-forest block mb-1">
            Studio Booking & Production Calendar
          </span>
          <h1 className="font-serif text-3xl font-light text-noir-900 dark:text-offwhite">
            Kalender Schedule Studio
          </h1>
          <p className="text-xs text-noir-500 dark:text-noir-400 mt-1">
            Klik tanggal di kalender untuk membuat jadwal shooting, meeting, atau deadline baru. Semua jadwal otomatis terhubung ke Job Board.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateOnDate(selectedDate)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-forest text-white text-xs uppercase tracking-[0.15em] font-medium hover:bg-forest-light transition-colors rounded-sm shrink-0"
        >
          <Plus size={15} />
          <span>Buat Schedule Baru</span>
        </button>
      </div>

      {/* Category Filter + Month Navigation */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 p-3.5 rounded-sm">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrevMonth}
            className="p-1.5 border border-black/10 dark:border-white/10 rounded-sm hover:border-forest"
            title="Bulan Sebelumnya"
          >
            <ChevronLeft size={16} />
          </button>
          <h2 className="font-serif text-xl min-w-[170px] text-center text-noir-900 dark:text-offwhite">
            {MONTHS_ID[viewMonth]} {viewYear}
          </h2>
          <button
            type="button"
            onClick={goNextMonth}
            className="p-1.5 border border-black/10 dark:border-white/10 rounded-sm hover:border-forest"
            title="Bulan Berikutnya"
          >
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            onClick={() => {
              setViewYear(now.getFullYear());
              setViewMonth(now.getMonth());
              setSelectedDate(todayIso);
            }}
            className="ml-2 px-3 py-1 text-[11px] font-mono border border-black/15 dark:border-white/15 hover:border-forest rounded-sm"
          >
            Hari Ini
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "all", label: "Semua" },
            { id: "Shooting", label: "Shooting" },
            { id: "Meeting", label: "Meeting" },
            { id: "Editing", label: "Editing" },
            { id: "Delivery", label: "Delivery" },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1 text-[11px] font-mono rounded-sm transition-colors ${
                categoryFilter === cat.id
                  ? "bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900"
                  : "bg-offwhite-alt dark:bg-noir-950 text-noir-500 hover:text-noir-900 dark:hover:text-white"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Calendar + Day Agenda Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Calendar Grid */}
        <div className="xl:col-span-8 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm overflow-hidden">
          <div className="grid grid-cols-7 border-b border-black/10 dark:border-white/10 bg-offwhite-alt dark:bg-noir-950">
            {WEEKDAYS_ID.map((w) => (
              <div
                key={w}
                className="py-2.5 text-center text-[10px] font-mono uppercase tracking-wider text-noir-500"
              >
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {calendarCells.map((cell) => {
              const dayJobs = jobsByDate.get(cell.iso) || [];
              const isToday = cell.iso === todayIso;
              const isSelected = cell.iso === selectedDate;

              return (
                <div
                  key={cell.iso}
                  onClick={() => setSelectedDate(cell.iso)}
                  onDoubleClick={() => openCreateOnDate(cell.iso)}
                  className={`min-h-[92px] sm:min-h-[112px] p-1.5 border-b border-r border-black/5 dark:border-white/5 cursor-pointer transition-colors group relative ${
                    !cell.inCurrentMonth
                      ? "bg-offwhite-alt/50 dark:bg-noir-950/60 text-noir-400"
                      : "bg-white dark:bg-noir-900"
                  } ${
                    isSelected
                      ? "ring-2 ring-inset ring-forest bg-forest/5 dark:bg-forest/10"
                      : "hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-xs font-mono w-6 h-6 flex items-center justify-center rounded-full ${
                        isToday
                          ? "bg-forest text-white font-semibold"
                          : cell.inCurrentMonth
                          ? "text-noir-800 dark:text-noir-200"
                          : "text-noir-400"
                      }`}
                    >
                      {cell.day}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openCreateOnDate(cell.iso);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-0.5 text-forest hover:bg-forest hover:text-white rounded transition-all"
                      title={`Tambah jadwal tgl ${cell.iso}`}
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  <div className="space-y-1">
                    {dayJobs.slice(0, 3).map((jb) => (
                      <button
                        key={jb.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDate(cell.iso);
                          openEditJob(jb);
                        }}
                        className={`w-full text-left px-1.5 py-0.5 rounded-sm text-[10px] truncate block transition-opacity hover:opacity-90 ${
                          CATEGORY_STYLE[jb.category] || CATEGORY_STYLE.Other
                        } ${jb.stage === "done" ? "opacity-55 line-through" : ""}`}
                      >
                        {jb.startTime ? `${jb.startTime} ` : ""}
                        {jb.title}
                      </button>
                    ))}
                    {dayJobs.length > 3 && (
                      <span className="text-[9px] font-mono text-forest block px-1">
                        +{dayJobs.length - 3} jadwal lagi
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Day Agenda + Upcoming */}
        <div className="xl:col-span-4 space-y-5">
          {/* Selected Date Card */}
          <div className="p-5 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-black/10 dark:border-white/10">
              <div>
                <span className="text-[10px] font-mono uppercase text-forest block">
                  Jadwal Tanggal Dipilih
                </span>
                <h3 className="font-serif text-xl text-noir-900 dark:text-offwhite">
                  {selectedDate}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => openCreateOnDate(selectedDate)}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-forest text-white text-xs rounded-sm hover:bg-forest-light"
              >
                <Plus size={13} />
                <span>Tambah</span>
              </button>
            </div>

            {selectedDayJobs.length === 0 ? (
              <div className="py-6 text-center text-xs text-noir-500 space-y-2">
                <CalendarIcon size={22} className="mx-auto text-noir-400" />
                <p>Belum ada jadwal di tanggal {selectedDate}.</p>
                <button
                  type="button"
                  onClick={() => openCreateOnDate(selectedDate)}
                  className="text-forest hover:underline font-medium"
                >
                  + Jadwalkan di tanggal ini
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDayJobs.map((job) => (
                  <div
                    key={job.id}
                    className="p-3.5 bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 rounded-sm space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-block px-2 py-0.5 text-[9px] font-mono uppercase rounded-sm mb-1 ${
                            CATEGORY_STYLE[job.category] || CATEGORY_STYLE.Other
                          }`}
                        >
                          {job.category}
                        </span>
                        <h4 className="font-medium text-sm text-noir-900 dark:text-offwhite">
                          {job.title}
                        </h4>
                        <p className="text-xs text-noir-500">{job.clientName}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditJob(job)}
                          className="p-1 text-noir-500 hover:text-forest"
                          title="Edit"
                        >
                          <Edit size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteJob(job)}
                          className="p-1 text-red-500 hover:text-red-700"
                          title="Hapus"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1 text-[11px] text-noir-500">
                      <div className="flex items-center gap-1.5">
                        <Clock size={12} />
                        <span>
                          {job.startTime || "09:00"} – {job.endTime || "17:00"} WIB
                        </span>
                      </div>
                      {job.location && (
                        <div className="flex items-center gap-1.5">
                          <MapPin size={12} />
                          <span>{job.location}</span>
                        </div>
                      )}
                      {job.assignee && (
                        <div className="flex items-center gap-1.5">
                          <User size={12} />
                          <span>PIC: {job.assignee}</span>
                        </div>
                      )}
                    </div>

                    {job.clientWhatsapp && (
                      <a
                        href={`https://wa.me/${job.clientWhatsapp.replace(/[^0-9]/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-forest hover:underline pt-1"
                      >
                        <MessageSquare size={12} />
                        <span>Hubungi Klien via WA</span>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Schedule List */}
          <div className="p-5 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 rounded-sm space-y-3">
            <span className="text-[10px] font-mono uppercase tracking-widest text-noir-400 block">
              Jadwal Mendatang ({upcomingJobs.length})
            </span>
            {upcomingJobs.length === 0 ? (
              <p className="text-xs text-noir-500">Tidak ada jadwal aktif mendatang.</p>
            ) : (
              <div className="divide-y divide-black/5 dark:divide-white/5">
                {upcomingJobs.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setSelectedDate(u.eventDate);
                      openEditJob(u);
                    }}
                    className="w-full py-2.5 text-left flex items-center justify-between gap-3 hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-noir-900 dark:text-offwhite truncate">
                        {u.title}
                      </p>
                      <p className="text-[11px] text-noir-500 truncate">
                        {u.clientName} • {u.startTime || "09:00"}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 bg-offwhite-alt dark:bg-noir-950 rounded shrink-0">
                      {u.eventDate}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <JobFormModal
        open={modalOpen}
        editingJob={editingJob}
        defaultDate={modalDefaultDate}
        inquiries={inquiries}
        invoices={invoices}
        onClose={() => setModalOpen(false)}
        onSaved={onRefresh}
        showToast={showToast}
      />
    </div>
  );
}
