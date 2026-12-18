import { NextResponse } from "next/server";
import { z } from "zod";
import { extractPdfContent } from "@/lib/pdfTextExtractor";
import {
  ImportedInvoiceDraft,
  parseCsvInvoices,
  parseInvoicePdfSpans,
  parseIdNumber,
  normalizeToIsoDate,
} from "@/lib/invoiceImportParser";
import { importInvoices } from "@/lib/store";

const commitItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional().default(""),
  qty: z.number().min(1),
  unitPrice: z.number().min(0),
});

const commitInvoiceSchema = z.object({
  invoiceNumber: z.string().optional(),
  clientName: z.string().min(1, "Nama klien wajib diisi"),
  clientEmail: z.string().optional().default(""),
  clientWhatsapp: z.string().optional().default(""),
  clientAddress: z.string().optional().default(""),
  serviceName: z.string().optional().default("Layanan Studio"),
  eventDate: z.string().optional().default(""),
  issueDate: z.string().min(1),
  dueDate: z.string().min(1),
  items: z.array(commitItemSchema).min(1),
  discount: z.number().min(0).optional().default(0),
  taxPercent: z.number().min(0).max(100).optional().default(0),
  paidAmount: z.number().min(0).optional().default(0),
  status: z
    .enum(["draft", "sent", "partial_paid", "paid", "overdue", "cancelled"])
    .optional()
    .default("sent"),
  paymentMethod: z.string().optional().default("Transfer Bank"),
  notes: z.string().optional().default(""),
});

const commitPayloadSchema = z.object({
  duplicateMode: z.enum(["skip", "overwrite"]).optional().default("skip"),
  invoices: z.array(commitInvoiceSchema).min(1, "Minimal 1 invoice untuk diimport"),
});

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || "";

    // Mode 1: Multipart upload (.pdf, .csv, .json) -> parse & return preview drafts
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const uploadedFiles = formData.getAll("files");
      const singleFile = formData.get("file");
      const files = [
        ...uploadedFiles,
        ...(singleFile ? [singleFile] : []),
      ].filter((f): f is File => f instanceof File);

      if (files.length === 0) {
        return NextResponse.json(
          { success: false, error: "Pilih minimal 1 file PDF, CSV, atau JSON." },
          { status: 400 }
        );
      }

      const drafts: ImportedInvoiceDraft[] = [];
      const warnings: string[] = [];

      for (const file of files) {
        const lowerName = file.name.toLowerCase();
        const arrayBuf = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuf);

        if (lowerName.endsWith(".pdf")) {
          const { spans, rawText } = extractPdfContent(buffer);
          if (!rawText && spans.length === 0) {
            warnings.push(
              `${file.name}: Tidak ada teks yang bisa dibaca (kemungkinan PDF hasil scan gambar). Gunakan input manual atau CSV.`
            );
            continue;
          }
          const parsed = parseInvoicePdfSpans(spans, rawText, file.name);
          drafts.push(parsed);
        } else if (lowerName.endsWith(".csv") || lowerName.endsWith(".txt")) {
          const text = buffer.toString("utf-8");
          const csvDrafts = parseCsvInvoices(text);
          if (csvDrafts.length === 0) {
            warnings.push(`${file.name}: Tidak ada baris invoice valid ditemukan di CSV.`);
          } else {
            drafts.push(...csvDrafts);
          }
        } else if (lowerName.endsWith(".json")) {
          try {
            const rawJson = JSON.parse(buffer.toString("utf-8"));
            const arr = Array.isArray(rawJson)
              ? rawJson
              : Array.isArray(rawJson?.invoices)
              ? rawJson.invoices
              : Array.isArray(rawJson?.data)
              ? rawJson.data
              : [rawJson];

            for (let i = 0; i < arr.length; i++) {
              const row = arr[i];
              if (!row || typeof row !== "object") continue;
              const fallbackDate = new Date().toISOString().split("T")[0];
              const issueDate = normalizeToIsoDate(row.issueDate || row.tanggal, fallbackDate);
              const dueDate = normalizeToIsoDate(row.dueDate || row.jatuhTempo, issueDate);
              const rawItems = Array.isArray(row.items) && row.items.length > 0
                ? row.items
                : [
                    {
                      id: `json-item-${Date.now()}-${i}`,
                      title: row.serviceName || row.produk || "Layanan Studio",
                      description: row.description || "",
                      qty: Number(row.qty) || 1,
                      unitPrice: parseIdNumber(row.unitPrice ?? row.total ?? 0),
                    },
                  ];

              drafts.push({
                invoiceNumber: row.invoiceNumber || row.referensi || undefined,
                clientName: row.clientName || row.namaKlien || `Klien JSON ${i + 1}`,
                clientEmail: row.clientEmail || row.email || "",
                clientWhatsapp: row.clientWhatsapp || row.whatsapp || "",
                clientAddress: row.clientAddress || row.alamat || "",
                serviceName: row.serviceName || rawItems[0]?.title || "Layanan Studio",
                eventDate: row.eventDate || "",
                issueDate,
                dueDate,
                items: rawItems.map((it: Record<string, unknown>, idx: number) => ({
                  id: String(it.id || `json-it-${Date.now()}-${idx}`),
                  title: String(it.title || "Layanan"),
                  description: String(it.description || ""),
                  qty: Math.max(1, Math.round(Number(it.qty) || 1)),
                  unitPrice: parseIdNumber(it.unitPrice as string | number),
                })),
                discount: parseIdNumber(row.discount ?? 0),
                taxPercent: Number(row.taxPercent) || 0,
                paidAmount: parseIdNumber(row.paidAmount ?? 0),
                status: row.status || "sent",
                paymentMethod: row.paymentMethod || "Transfer Bank",
                notes: row.notes || `Diimpor dari ${file.name}`,
                sourceFile: file.name,
              });
            }
          } catch {
            warnings.push(`${file.name}: Format JSON tidak valid.`);
          }
        } else {
          warnings.push(`${file.name}: Format belum didukung (gunakan .pdf, .csv, atau .json).`);
        }
      }

      return NextResponse.json({
        success: true,
        drafts,
        warnings,
      });
    }

    // Mode 2: Commit confirmed drafts into PostgreSQL + db.json
    const body = await req.json();
    const parsed = commitPayloadSchema.parse(body);

    const normalizedRows = parsed.invoices.map((inv) => ({
      ...inv,
      serviceName: inv.serviceName || inv.items[0]?.title || "Layanan Studio",
    }));

    const result = await importInvoices(normalizedRows, parsed.duplicateMode);

    return NextResponse.json({
      success: true,
      createdCount: result.created.length,
      updatedCount: result.updated.length,
      skippedCount: result.skipped.length,
      data: result,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0]?.message || "Data import tidak valid", errors: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
