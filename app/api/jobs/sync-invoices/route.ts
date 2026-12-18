import { NextResponse } from "next/server";
import { createJob, getInvoices, getJobs } from "@/lib/store";
import { buildJobFromInvoiceData } from "@/lib/jobFromInvoice";

/**
 * Create StudioJob entries automatically from active invoices (taking each invoice's eventDate).
 * Accepts optional `{ invoiceId?: string }` to sync one specific invoice, or syncs all unsynced invoices.
 */
export async function POST(req: Request) {
  try {
    let targetInvoiceId: string | undefined;
    try {
      const body = await req.json();
      targetInvoiceId = body?.invoiceId;
    } catch {
      // Empty body syncs all unsynced active invoices
    }

    const [invoices, existingJobs] = await Promise.all([getInvoices(), getJobs()]);
    const existingByInvoiceId = new Set(
      existingJobs.map((j) => j.invoiceId).filter(Boolean)
    );

    const candidates = invoices.filter((inv) => {
      if (targetInvoiceId) return inv.id === targetInvoiceId;
      return inv.status !== "cancelled";
    });

    const created = [];
    let skippedCount = 0;

    for (const inv of candidates) {
      if (existingByInvoiceId.has(inv.id)) {
        skippedCount++;
        continue;
      }
      const jobPayload = buildJobFromInvoiceData(inv);
      const saved = await createJob(jobPayload);
      created.push(saved);
      existingByInvoiceId.add(inv.id);
    }

    return NextResponse.json({
      success: true,
      createdCount: created.length,
      skippedCount,
      data: created,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
