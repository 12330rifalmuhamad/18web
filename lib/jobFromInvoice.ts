import { Invoice, JobCategory, JobChecklistItem, StudioJob } from "./types";

export const DEFAULT_JOB_CHECKLIST_LABELS: string[] = [
  "Konfirmasi lokasi & jadwal dengan klien",
  "Persiapan kamera, lensa, baterai & memory card",
  "Backup file RAW ke storage studio",
  "Seleksi & color grading selesai",
  "Kirim hasil akhir ke klien",
];

const MONTH_MAP: Record<string, string> = {
  januari: "01",
  jan: "01",
  january: "01",
  februari: "02",
  feb: "02",
  february: "02",
  maret: "03",
  mar: "03",
  march: "03",
  april: "04",
  apr: "04",
  mei: "05",
  may: "05",
  juni: "06",
  jun: "06",
  june: "06",
  juli: "07",
  jul: "07",
  july: "07",
  agustus: "08",
  agu: "08",
  aug: "08",
  august: "08",
  september: "09",
  sep: "09",
  sept: "09",
  oktober: "10",
  okt: "10",
  oct: "10",
  october: "10",
  november: "11",
  nov: "11",
  desember: "12",
  des: "12",
  dec: "12",
  december: "12",
};

/**
 * Converts invoice eventDate strings (YYYY-MM-DD, DD/MM/YYYY, "20 Agustus 2026", etc.)
 * into clean YYYY-MM-DD for Calendar & Job Board scheduling.
 */
export function parseFlexibleEventDate(
  rawDate?: string,
  fallbackDate?: string
): string {
  const fallback =
    fallbackDate && /^\d{4}-\d{2}-\d{2}/.test(fallbackDate)
      ? fallbackDate.slice(0, 10)
      : new Date().toISOString().split("T")[0];

  if (!rawDate) return fallback;
  const trimmed = rawDate.trim();
  if (!trimmed || /^(tbd|belum|n\/a|-)$/i.test(trimmed)) return fallback;

  // 1. ISO YYYY-MM-DD
  const iso = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;

  // 2. DD/MM/YYYY or DD-MM-YYYY
  const dmy = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  }

  // 3. "20 Agustus 2026" or "Agustus 20, 2026" or "Juni 2026"
  const lower = trimmed.toLowerCase().replace(/,/g, " ");
  const yearMatch = lower.match(/\b(20\d{2})\b/);
  if (yearMatch) {
    const year = yearMatch[1];
    let monthNum = "";
    for (const [key, val] of Object.entries(MONTH_MAP)) {
      if (new RegExp(`\\b${key}\\b`, "i").test(lower)) {
        monthNum = val;
        break;
      }
    }
    if (monthNum) {
      const dayMatch = lower.match(/\b(\d{1,2})\b/);
      const dayNum = dayMatch
        ? Math.min(31, Math.max(1, parseInt(dayMatch[1], 10)))
        : 1;
      return `${year}-${monthNum}-${String(dayNum).padStart(2, "0")}`;
    }
  }

  return fallback;
}

export function detectCategoryFromService(serviceName: string): JobCategory {
  const s = (serviceName || "").toLowerCase();
  if (s.includes("meeting") || s.includes("konsultasi")) return "Meeting";
  if (s.includes("edit") || s.includes("retouch")) return "Editing";
  if (s.includes("cetak") || s.includes("album") || s.includes("delivery")) return "Delivery";
  return "Shooting";
}

export function buildJobFromInvoiceData(
  inv: Invoice
): Omit<StudioJob, "id" | "createdAt"> {
  const resolvedDate = parseFlexibleEventDate(inv.eventDate, inv.issueDate);
  const itemsDesc = (inv.items || [])
    .map(
      (it) =>
        `• ${it.title}${it.description ? ` (${it.description})` : ""} x${it.qty}`
    )
    .join("\n");

  const checklist: JobChecklistItem[] = DEFAULT_JOB_CHECKLIST_LABELS.map(
    (label, idx) => ({
      id: `chk-inv-${Date.now()}-${idx}`,
      label,
      done: false,
    })
  );

  return {
    title: `${inv.serviceName || inv.items?.[0]?.title || "Dokumentasi"} — ${inv.clientName}`,
    clientName: inv.clientName,
    clientWhatsapp: inv.clientWhatsapp || "",
    inquiryId: inv.inquiryId,
    invoiceId: inv.id,
    category: detectCategoryFromService(inv.serviceName),
    eventDate: resolvedDate,
    startTime: "09:00",
    endTime: "16:00",
    deadline: "",
    location: inv.clientAddress || "",
    stage: "todo",
    priority:
      inv.status === "paid" || inv.status === "partial_paid" ? "high" : "medium",
    assignee: "Tim Delapan Belas",
    deliverableUrl: "",
    notes: `Referensi Invoice: ${inv.invoiceNumber}${
      inv.eventDate ? ` | Info Tanggal Acara Invoice: ${inv.eventDate}` : ""
    }${itemsDesc ? `\nRincian Paket:\n${itemsDesc}` : ""}`,
    checklist,
    order: 0,
  };
}
