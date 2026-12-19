import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getInvoices,
  getNextInvoiceNumber,
  createInvoice,
  updateInvoice,
  deleteInvoice,
} from "@/lib/store";

const invoiceItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1, "Nama item wajib diisi"),
  description: z.string().optional().default(""),
  qty: z.number().min(1, "Qty minimal 1"),
  unitPrice: z.number().min(0, "Harga tidak boleh negatif"),
});

const invoiceStatusEnum = z.enum([
  "draft",
  "sent",
  "partial_paid",
  "paid",
  "overdue",
  "cancelled",
]);

const createInvoiceSchema = z.object({
  invoiceNumber: z.string().optional(),
  inquiryId: z.string().optional(),
  clientName: z.string().min(2, "Nama klien wajib diisi"),
  clientEmail: z.string().optional().default(""),
  clientWhatsapp: z.string().optional().default(""),
  clientAddress: z.string().optional().default(""),
  serviceName: z.string().min(1, "Nama layanan wajib diisi"),
  eventDate: z.string().optional().default(""),
  issueDate: z.string().min(1, "Tanggal terbit wajib diisi"),
  dueDate: z.string().min(1, "Tanggal jatuh tempo wajib diisi"),
  items: z.array(invoiceItemSchema).min(1, "Minimal 1 item tagihan diperlukan"),
  discount: z.number().min(0).optional().default(0),
  taxPercent: z.number().min(0).max(100).optional().default(0),
  paidAmount: z.number().min(0).optional().default(0),
  status: invoiceStatusEnum.optional().default("draft"),
  paymentMethod: z.string().optional().default("Transfer Bank"),
  notes: z.string().optional().default(""),
  design: z.record(z.string(), z.any()).optional(),
});

const patchInvoiceSchema = z.object({
  id: z.string().min(1, "Invoice ID wajib diisi"),
  invoiceNumber: z.string().optional(),
  inquiryId: z.string().optional(),
  clientName: z.string().min(2).optional(),
  clientEmail: z.string().optional(),
  clientWhatsapp: z.string().optional(),
  clientAddress: z.string().optional(),
  serviceName: z.string().min(1).optional(),
  eventDate: z.string().optional(),
  issueDate: z.string().min(1).optional(),
  dueDate: z.string().min(1).optional(),
  items: z.array(invoiceItemSchema).min(1).optional(),
  discount: z.number().min(0).optional(),
  taxPercent: z.number().min(0).max(100).optional(),
  paidAmount: z.number().min(0).optional(),
  status: invoiceStatusEnum.optional(),
  paymentMethod: z.string().optional(),
  notes: z.string().optional(),
  design: z.record(z.string(), z.any()).optional(),
});

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const dateParam = url.searchParams.get("date") || undefined;
    const [invoices, nextInvoiceNumber] = await Promise.all([
      getInvoices(),
      getNextInvoiceNumber(dateParam),
    ]);
    return NextResponse.json({
      success: true,
      data: invoices,
      nextInvoiceNumber,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createInvoiceSchema.parse(body);
    const created = await createInvoice(parsed);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0]?.message || "Validasi gagal", errors: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, ...patchData } = patchInvoiceSchema.parse(body);
    const updated = await updateInvoice(id, patchData);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Invoice tidak ditemukan" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0]?.message || "Validasi gagal", errors: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  return PATCH(req);
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Invoice ID is required" },
        { status: 400 }
      );
    }
    const ok = await deleteInvoice(id);
    return NextResponse.json({ success: ok });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
