import { InvoiceItem, InvoiceStatus } from "./types";
import type { PdfTextSpan } from "./pdfTextExtractor";

export interface ImportedInvoiceDraft {
  invoiceNumber?: string;
  clientName: string;
  clientEmail: string;
  clientWhatsapp: string;
  clientAddress: string;
  serviceName: string;
  eventDate: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceItem[];
  discount: number;
  taxPercent: number;
  paidAmount: number;
  status: InvoiceStatus;
  paymentMethod: string;
  notes: string;
  sourceFile?: string;
}

const todayIso = () => new Date().toISOString().split("T")[0];

export const parseIdNumber = (raw: string | number | undefined): number => {
  if (typeof raw === "number") return Number.isFinite(raw) ? Math.round(raw) : 0;
  if (!raw) return 0;
  let str = String(raw).trim();
  // Strip currency symbol & whitespace
  str = str.replace(/rp\.?/gi, "").replace(/\s+/g, "");
  // Indonesian decimal format like 3.500.000,00 -> remove ,00 decimal part
  if (/,\d{1,2}$/.test(str)) {
    str = str.replace(/,\d{1,2}$/, "");
  } else if (/\.\d{2}$/.test(str) && str.includes(",")) {
    // US format like 3,500,000.00
    str = str.replace(/\.\d{2}$/, "");
  }
  const digits = str.replace(/[^0-9-]/g, "");
  const num = Number.parseInt(digits, 10);
  return Number.isFinite(num) ? Math.max(0, num) : 0;
};

export const normalizeToIsoDate = (raw: string | undefined, fallback = todayIso()): string => {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
  const slashMatch = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (slashMatch) {
    const dd = slashMatch[1].padStart(2, "0");
    const mm = slashMatch[2].padStart(2, "0");
    const yyyy = slashMatch[3];
    return `${yyyy}-${mm}-${dd}`;
  }
  return fallback;
};

const normalizeStatus = (raw: string | undefined, total: number, paidAmount: number): InvoiceStatus => {
  const s = (raw || "").trim().toLowerCase();
  if (["paid", "lunas", "settled"].includes(s)) return "paid";
  if (["partial", "partial_paid", "dp", "cicilan"].includes(s)) return "partial_paid";
  if (["sent", "terkirim", "open", "unpaid", "belum lunas"].includes(s)) return "sent";
  if (["overdue", "jatuh tempo", "telat"].includes(s)) return "overdue";
  if (["cancelled", "batal", "dibatalkan", "void"].includes(s)) return "cancelled";
  if (["draft"].includes(s)) return "draft";
  if (paidAmount >= total && total > 0) return "paid";
  if (paidAmount > 0) return "partial_paid";
  return "sent";
};

/**
 * Parse extracted text from a Delapan Belas / Jurnal / general Indonesian PDF invoice.
 */
export function parseInvoicePdfText(rawText: string, fileName = "invoice.pdf"): ImportedInvoiceDraft {
  const cleanText = (rawText || "").replace(/\r/g, "");
  const lines = cleanText
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  // 1. Invoice number / Referensi
  const refMatch =
    cleanText.match(/Referensi\s*[:\-]?\s*([A-Z0-9][A-Z0-9\-\/]+)/i) ||
    cleanText.match(/(?:No\.?\s*Invoice|Invoice\s*No\.?|Nomor)\s*[:\-]?\s*([A-Z0-9][A-Z0-9\-\/]+)/i) ||
    cleanText.match(/\b(INV[-/][A-Z0-9\-\/]+)\b/i);
  const invoiceNumber = refMatch ? refMatch[1].trim() : undefined;

  // 2. Dates (Tanggal & Tgl. Jatuh Tempo)
  const issueMatch = cleanText.match(/(?<!Jatuh\s*Tempo\s*)Tanggal\s*[:\-]?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}|\d{4}-\d{2}-\d{2})/i);
  const dueMatch = cleanText.match(/(?:Tgl\.?\s*Jatuh\s*Tempo|Jatuh\s*Tempo|Due\s*Date)\s*[:\-]?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}|\d{4}-\d{2}-\d{2})/i);
  const issueDate = normalizeToIsoDate(issueMatch?.[1], todayIso());
  const dueDate = normalizeToIsoDate(dueMatch?.[1], issueDate);

  // 3. Client Name & Address
  let clientName = "";
  let clientAddress = "";
  let clientEmail = "";
  let clientWhatsapp = "";

  const tagihanIdx = lines.findIndex((l) => /Tagihan\s*Kepada|Ditagihkan\s*Kepada|Bill\s*To/i.test(l));
  const produkIdx = lines.findIndex((l) => /Produk\s+Deskripsi|Deskripsi\s+Layanan|Kuantitas/i.test(l));

  if (tagihanIdx !== -1) {
    const endIdx = produkIdx > tagihanIdx ? produkIdx : Math.min(lines.length, tagihanIdx + 12);
    const blockLines = lines.slice(tagihanIdx + 1, endIdx);

    // Filter out own studio details if PDF column layout interleaved them
    const companyNoiseRegex = /^(delapanbelas\.pro|delapan\s*belas|Jl\.\s*Pd\.?\s*Cikampek|Telp:\s*087889642204|Email:\s*delap[a]?nbelas@gmail\.com|Informasi\s*Perusahaan)/i;
    const candidateLines: string[] = [];
    for (const ln of blockLines) {
      if (companyNoiseRegex.test(ln)) continue;
      // Strip inline studio domain if two columns merged on one line
      const cleaned = ln
        .replace(/Informasi\s*Perusahaan/gi, "")
        .replace(/Tagihan\s*Kepada/gi, "")
        .replace(/delapanbelas\.pro/gi, "")
        .replace(/Jl\.\s*Pd\.?\s*Cikampek,?\s*E7\s*no\s*23/gi, "")
        .replace(/Telp:\s*087889642204/gi, "")
        .replace(/Email:\s*delap[a]?nbelas@gmail\.com/gi, "")
        .trim();
      if (cleaned) candidateLines.push(cleaned);
    }

    if (candidateLines.length > 0) {
      clientName = candidateLines[0];
      const addrParts: string[] = [];
      for (const extra of candidateLines.slice(1)) {
        const em = extra.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
        const wa = extra.match(/(\+?\d[\d\s\-]{7,15}\d)/);
        if (em && !clientEmail && /email/i.test(extra)) {
          clientEmail = em[1];
        } else if (wa && !clientWhatsapp && /(telp|wa|whatsapp|hp)/i.test(extra)) {
          clientWhatsapp = wa[1].replace(/\s+/g, "");
        } else {
          addrParts.push(extra);
        }
      }
      clientAddress = addrParts.join(", ");
    }
  }

  if (!clientName) {
    clientName = fileName.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim() || "Klien Import PDF";
  }

  // 4. Parse Items between Produk header and Subtotal/Total
  const items: InvoiceItem[] = [];
  const subtotalIdx = lines.findIndex((l) => /^Subtotal\b|^Total\b/i.test(l));
  if (produkIdx !== -1) {
    const endRowIdx = subtotalIdx > produkIdx ? subtotalIdx : lines.length;
    const itemRegionLines = lines.slice(produkIdx + 1, endRowIdx);
    const joinedRegion = itemRegionLines.join(" ");

    // Match rows ending with: <qty> <price> <lineTotal> (e.g. "1 3.500.000,00 3.500.000,00")
    const rowPattern = /(.+?)\s+(\d+(?:[.,]\d+)?)\s+([\d.,]+,\d{2}|Rp\s*[\d.,]+|\d[\d.,]{3,})\s+([\d.,]+,\d{2}|Rp\s*[\d.,]+|\d[\d.,]{3,})(?=\s|$)/g;
    let m: RegExpExecArray | null;
    let itemCounter = 1;
    while ((m = rowPattern.exec(joinedRegion)) !== null) {
      const textPart = m[1].trim();
      const qty = Math.max(1, Math.round(Number.parseFloat(m[2].replace(",", ".")) || 1));
      const unitPrice = parseIdNumber(m[3]);
      if (unitPrice <= 0 && parseIdNumber(m[4]) <= 0) continue;

      // Split textPart smartly if "Paket ..." + description exists
      const words = textPart.split(/\s+/);
      let title = textPart;
      let description = "";
      if (words.length > 6) {
        // Heuristic: if "Paket" appears twice, split at second "Paket"
        const secondPaketIdx = textPart.toLowerCase().indexOf("paket ", 5);
        if (secondPaketIdx > 3) {
          title = textPart.slice(0, secondPaketIdx).trim();
          description = textPart.slice(secondPaketIdx).trim();
        } else {
          title = words.slice(0, 4).join(" ");
          description = words.slice(4).join(" ");
        }
      }

      items.push({
        id: `pdf-item-${Date.now()}-${itemCounter++}`,
        title: title || "Layanan Fotografi",
        description,
        qty,
        unitPrice: unitPrice > 0 ? unitPrice : Math.round(parseIdNumber(m[4]) / qty),
      });
    }
  }

  // Fallback if regex didn't catch multi-line table cleanly: extract Total amount
  const totalMatch =
    cleanText.match(/\bTotal\s*(?:Rp\.?)?\s*([\d.,]+(?:,\d{2})?)/i) ||
    cleanText.match(/\bSubtotal\s*(?:Rp\.?)?\s*([\d.,]+(?:,\d{2})?)/i);
  const parsedTotal = parseIdNumber(totalMatch?.[1]);

  if (items.length === 0) {
    items.push({
      id: `pdf-item-${Date.now()}-1`,
      title: "Layanan Dokumentasi Studio",
      description: `Diimpor dari ${fileName}`,
      qty: 1,
      unitPrice: parsedTotal,
    });
  }

  return {
    invoiceNumber,
    clientName,
    clientEmail,
    clientWhatsapp,
    clientAddress,
    serviceName: items[0]?.title || "Layanan Studio",
    eventDate: "",
    issueDate,
    dueDate,
    items,
    discount: 0,
    taxPercent: 0,
    paidAmount: 0,
    status: "sent",
    paymentMethod: "Transfer Bank",
    notes: `Diimpor dari PDF (${fileName})`,
    sourceFile: fileName,
  };
}

/**
 * Coordinate-aware PDF parser for Delapan Belas / Jurnal multi-column PDF invoices.
 * Separates left/right columns and table cell X-boundaries before falling back to line text parsing.
 */
export function parseInvoicePdfSpans(
  spans: PdfTextSpan[],
  rawText: string,
  fileName = "invoice.pdf"
): ImportedInvoiceDraft {
  const fallback = parseInvoicePdfText(rawText, fileName);
  if (!spans || spans.length === 0) return fallback;

  // Locate header markers by Y coordinate
  const billToHeader = spans.find((s) => /Tagihan\s*Kepada|Bill\s*To/i.test(s.text));
  const produkHeader = spans.find((s) => /^Produk$/i.test(s.text.trim()));
  const deskripsiHeader = spans.find((s) => /^Deskripsi$/i.test(s.text.trim()));
  const qtyHeader = spans.find((s) => /^Kuantitas$/i.test(s.text.trim()));
  const hargaHeader = spans.find((s) => /^Harga$/i.test(s.text.trim()));
  const jumlahHeader = spans.find((s) => /^Jumlah$/i.test(s.text.trim()));
  const subtotalHeader = spans.find((s) => /^Subtotal$/i.test(s.text.trim()) || /^Total$/i.test(s.text.trim()));

  // 1. Extract Right-Column Client Details accurately using Bill To X threshold
  let clientName = fallback.clientName;
  let clientAddress = fallback.clientAddress;
  let clientEmail = fallback.clientEmail;
  let clientWhatsapp = fallback.clientWhatsapp;

  if (billToHeader) {
    const minX = Math.max(200, billToHeader.x - 15);
    const maxY = billToHeader.y - 4;
    const minY = produkHeader ? produkHeader.y + 8 : maxY - 120;

    const clientSpans = spans
      .filter((s) => s.x >= minX && s.y < maxY && s.y > minY)
      .sort((a, b) => b.y - a.y || a.x - b.x);

    if (clientSpans.length > 0) {
      clientName = clientSpans[0].text.trim();
      const addrLines: string[] = [];
      for (const extra of clientSpans.slice(1)) {
        const txt = extra.text.trim();
        const em = txt.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
        const wa = txt.match(/(\+?\d[\d\s\-]{7,15}\d)/);
        if (em && /email/i.test(txt)) clientEmail = em[1];
        else if (wa && /(telp|wa|whatsapp|hp)/i.test(txt)) clientWhatsapp = wa[1].replace(/\s+/g, "");
        else addrLines.push(txt);
      }
      clientAddress = addrLines.join(" ");
    }
  }

  // 2. Extract Table Items accurately using column X boundaries
  const items: InvoiceItem[] = [];
  if (produkHeader && qtyHeader && hargaHeader && jumlahHeader) {
    const tableTopY = produkHeader.y - 6;
    const tableBottomY = subtotalHeader ? subtotalHeader.y + 6 : 0;

    const descX = deskripsiHeader ? deskripsiHeader.x - 15 : (produkHeader.x + qtyHeader.x) / 2;
    const qtyX = qtyHeader.x - 20;
    const hargaX = hargaHeader.x - 30;
    const jumlahX = jumlahHeader.x - 25;

    const bodySpans = spans
      .filter((s) => s.y < tableTopY && s.y > tableBottomY)
      .sort((a, b) => b.y - a.y || a.x - b.x);

    // Each numeric Qty span anchors an invoice line item row
    const qtyAnchors = bodySpans
      .filter((s) => s.x >= qtyX && s.x < hargaX && /^\d+(?:[.,]\d+)?$/.test(s.text.trim()))
      .sort((a, b) => b.y - a.y);

    if (qtyAnchors.length > 0) {
      for (let idx = 0; idx < qtyAnchors.length; idx++) {
        const anchor = qtyAnchors[idx];
        const prevAnchorY = idx > 0 ? qtyAnchors[idx - 1].y : tableTopY;
        const nextAnchorY = idx + 1 < qtyAnchors.length ? qtyAnchors[idx + 1].y : tableBottomY;

        // Vertical window belonging to this row (handles multi-line wrapped Produk/Deskripsi)
        const upperY = idx === 0 ? tableTopY : (prevAnchorY + anchor.y) / 2;
        const lowerY = idx === qtyAnchors.length - 1 ? tableBottomY : (anchor.y + nextAnchorY) / 2;

        const rowSpans = bodySpans.filter((s) => s.y <= upperY && s.y > lowerY);
        const title = rowSpans
          .filter((s) => s.x < descX)
          .sort((a, b) => b.y - a.y)
          .map((s) => s.text.trim())
          .join(" ");
        const description = rowSpans
          .filter((s) => s.x >= descX && s.x < qtyX)
          .sort((a, b) => b.y - a.y)
          .map((s) => s.text.trim())
          .join(" ");
        const hargaSpan = rowSpans.find((s) => s.x >= hargaX && s.x < jumlahX);
        const jumlahSpan = rowSpans.find((s) => s.x >= jumlahX);

        const qty = Math.max(1, Math.round(parseFloat(anchor.text.replace(",", ".")) || 1));
        const unitPrice = hargaSpan
          ? parseIdNumber(hargaSpan.text)
          : jumlahSpan
          ? Math.round(parseIdNumber(jumlahSpan.text) / qty)
          : 0;

        items.push({
          id: `pdf-span-${Date.now()}-${idx + 1}`,
          title: title || "Layanan Dokumentasi",
          description,
          qty,
          unitPrice,
        });
      }
    }
  }

  const finalItems = items.length > 0 ? items : fallback.items;

  return {
    ...fallback,
    clientName,
    clientAddress,
    clientEmail,
    clientWhatsapp,
    serviceName: finalItems[0]?.title || fallback.serviceName,
    items: finalItems,
  };
}

/**
 * Parse CSV / semicolon-delimited spreadsheet into grouped invoices.
 */
export function parseCsvInvoices(csvText: string): ImportedInvoiceDraft[] {
  const normalized = (csvText || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const rawLines = normalized.split("\n").filter((l) => l.trim().length > 0);
  if (rawLines.length < 2) return [];

  // Detect delimiter (, or ;)
  const headerLine = rawLines[0];
  const delimiter = headerLine.split(";").length > headerLine.split(",").length ? ";" : ",";

  const splitRow = (line: string): string[] => {
    const cells: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        cells.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  };

  const headers = splitRow(headerLine).map((h) =>
    h.toLowerCase().replace(/[^a-z0-9]/g, "")
  );

  const getCell = (row: string[], aliases: string[]) => {
    for (const alias of aliases) {
      const idx = headers.indexOf(alias);
      if (idx !== -1 && row[idx] !== undefined) return row[idx].trim();
    }
    return "";
  };

  const grouped = new Map<string, ImportedInvoiceDraft>();

  for (let r = 1; r < rawLines.length; r++) {
    const cols = splitRow(rawLines[r]);
    if (cols.every((c) => !c)) continue;

    const invoiceNumber = getCell(cols, ["invoicenumber", "nomorinvoice", "referensi", "noinvoice", "no"]);
    const clientName = getCell(cols, ["clientname", "namaklien", "klien", "perusahaan", "client"]) || `Klien Baris ${r}`;
    const clientEmail = getCell(cols, ["clientemail", "email"]);
    const clientWhatsapp = getCell(cols, ["clientwhatsapp", "whatsapp", "wa", "telp", "telepon", "nohp"]);
    const clientAddress = getCell(cols, ["clientaddress", "alamat", "lokasi"]);
    const issueDate = normalizeToIsoDate(getCell(cols, ["issuedate", "tanggal", "tglterbit"]), todayIso());
    const dueDate = normalizeToIsoDate(getCell(cols, ["duedate", "jatuhtempo", "tgljatuhtempo"]), issueDate);
    const eventDate = getCell(cols, ["eventdate", "tanggalacara", "tglacara"]);
    const itemTitle = getCell(cols, ["produk", "item", "itemtitle", "layanan", "servicename", "paket"]) || "Layanan Dokumentasi";
    const itemDesc = getCell(cols, ["deskripsi", "description", "keterangan"]);
    const qty = Math.max(1, Math.round(Number(getCell(cols, ["qty", "kuantitas", "jumlahitem"]) || "1") || 1));
    const unitPrice = parseIdNumber(getCell(cols, ["harga", "unitprice", "hargasatuan", "total", "nominal"]));
    const discount = parseIdNumber(getCell(cols, ["diskon", "discount"]));
    const taxPercent = Math.max(0, Math.min(100, Number(getCell(cols, ["pajak", "tax", "taxpercent"]) || "0") || 0));
    const paidAmount = parseIdNumber(getCell(cols, ["terbayar", "paid", "paidamount", "dp"]));
    const statusRaw = getCell(cols, ["status"]);
    const paymentMethod = getCell(cols, ["paymentmethod", "metodepembayaran"]) || "Transfer Bank";
    const notes = getCell(cols, ["notes", "catatan"]);

    const groupKey = invoiceNumber || `ROW-${r}-${clientName}`;
    const existing = grouped.get(groupKey);
    const newItem: InvoiceItem = {
      id: `csv-item-${Date.now()}-${r}`,
      title: itemTitle,
      description: itemDesc,
      qty,
      unitPrice,
    };

    if (existing) {
      existing.items.push(newItem);
    } else {
      grouped.set(groupKey, {
        invoiceNumber: invoiceNumber || undefined,
        clientName,
        clientEmail,
        clientWhatsapp,
        clientAddress,
        serviceName: itemTitle,
        eventDate,
        issueDate,
        dueDate,
        items: [newItem],
        discount,
        taxPercent,
        paidAmount,
        status: normalizeStatus(statusRaw, qty * unitPrice - discount, paidAmount),
        paymentMethod,
        notes,
        sourceFile: "CSV Import",
      });
    }
  }

  return Array.from(grouped.values()).map((inv) => {
    const subtotal = inv.items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
    const afterDisc = Math.max(0, subtotal - inv.discount);
    const total = afterDisc + Math.round((afterDisc * inv.taxPercent) / 100);
    return {
      ...inv,
      status: normalizeStatus(inv.status, total, inv.paidAmount),
    };
  });
}

export const CSV_INVOICE_TEMPLATE = [
  "Referensi,Nama Klien,Email,WhatsApp,Alamat,Tanggal,Jatuh Tempo,Produk,Deskripsi,Kuantitas,Harga,Diskon,DP Terbayar,Status,Catatan",
  'INV-18/2026/09/1801,"PT. Inspira Global Karya",finance@inspira.co.id,081234567890,"Jl. Jend. Sudirman Kav. 52-53 Jakarta",2026-09-29,2026-10-07,"Paket Dokumentasi Family Gathering","Paket Fotografi & Videography (edit durasi 5 menit) + Drone Shoot",1,3500000,0,3500000,paid,"Invoice lama terimport"',
].join("\n");
