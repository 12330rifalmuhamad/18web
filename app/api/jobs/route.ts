import { NextResponse } from "next/server";
import { z } from "zod";
import { getJobs, createJob, updateJob, deleteJob } from "@/lib/store";

const checklistItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  done: z.boolean(),
});

const jobSchema = z.object({
  title: z.string().min(2, "Judul job / jadwal wajib diisi"),
  clientName: z.string().min(1, "Nama klien wajib diisi"),
  clientWhatsapp: z.string().optional().default(""),
  inquiryId: z.string().optional(),
  invoiceId: z.string().optional(),
  category: z.enum(["Shooting", "Meeting", "Editing", "Delivery", "Other"]).optional().default("Shooting"),
  eventDate: z.string().min(1, "Tanggal wajib diisi"),
  startTime: z.string().optional().default("09:00"),
  endTime: z.string().optional().default("17:00"),
  deadline: z.string().optional().default(""),
  location: z.string().optional().default(""),
  stage: z.enum(["todo", "in_progress", "editing", "review", "done"]).optional().default("todo"),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional().default("medium"),
  assignee: z.string().optional().default("Tim Delapan Belas"),
  deliverableUrl: z.string().optional().default(""),
  notes: z.string().optional().default(""),
  checklist: z.array(checklistItemSchema).optional().default([]),
  order: z.number().optional().default(0),
});

const patchJobSchema = z.object({
  id: z.string().min(1, "Job ID wajib diisi"),
  title: z.string().min(2, "Judul job / jadwal wajib diisi").optional(),
  clientName: z.string().min(1, "Nama klien wajib diisi").optional(),
  clientWhatsapp: z.string().optional(),
  inquiryId: z.string().optional(),
  invoiceId: z.string().optional(),
  category: z.enum(["Shooting", "Meeting", "Editing", "Delivery", "Other"]).optional(),
  eventDate: z.string().min(1).optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  deadline: z.string().optional(),
  location: z.string().optional(),
  stage: z.enum(["todo", "in_progress", "editing", "review", "done"]).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  assignee: z.string().optional(),
  deliverableUrl: z.string().optional(),
  notes: z.string().optional(),
  checklist: z.array(checklistItemSchema).optional(),
  order: z.number().optional(),
});

export async function GET() {
  try {
    const jobs = await getJobs();
    return NextResponse.json({ success: true, data: jobs });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = jobSchema.parse(body);
    const created = await createJob(parsed);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0]?.message || "Validasi gagal", errors: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, ...patchData } = patchJobSchema.parse(body);
    const updated = await updateJob(id, patchData);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Job tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0]?.message || "Validasi gagal", errors: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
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
      return NextResponse.json({ success: false, error: "Job ID wajib diisi" }, { status: 400 });
    }
    const ok = await deleteJob(id);
    return NextResponse.json({ success: ok });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
