import { NextResponse } from "next/server";
import { getInquiries, createInquiry, updateInquiryStatus, deleteInquiry } from "@/lib/store";
import { z } from "zod";

const inquirySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  whatsapp: z.string().min(6, "Valid phone/WhatsApp number required"),
  service: z.string().min(1, "Service selection is required"),
  eventDate: z.string().optional().default(""),
  eventLocation: z.string().optional().default(""),
  budget: z.string().optional().default(""),
  message: z.string().min(5, "Message must be at least 5 characters"),
});

export async function GET() {
  try {
    const inquiries = await getInquiries();
    return NextResponse.json({ success: true, data: inquiries });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.json();
    const validated = inquirySchema.parse(rawBody);

    const newInquiry = await createInquiry({
      name: validated.name,
      email: validated.email,
      whatsapp: validated.whatsapp,
      service: validated.service,
      eventDate: validated.eventDate || "TBD",
      eventLocation: validated.eventLocation || "TBD",
      budget: validated.budget || "Standard",
      message: validated.message,
    });

    return NextResponse.json({ success: true, data: newInquiry }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, errors: error.issues }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { id, status } = await req.json();
    if (!id || !status) {
      return NextResponse.json({ success: false, error: "id and status are required" }, { status: 400 });
    }
    const updated = await updateInquiryStatus(id, status);
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Inquiry ID is required" }, { status: 400 });
    }
    const ok = await deleteInquiry(id);
    return NextResponse.json({ success: ok });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

