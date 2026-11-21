import { NextResponse } from "next/server";
import { getProjects, createProject } from "@/lib/store";

export async function GET() {
  try {
    const projects = await getProjects();
    return NextResponse.json({ success: true, data: projects });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.title || !body.coverImage) {
      return NextResponse.json({ success: false, error: "Title and Cover Image are required" }, { status: 400 });
    }
    const slug = body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
    const newProject = await createProject({
      ...body,
      slug,
      subtitle: body.subtitle || "",
      category: body.category || "Portrait",
      date: body.date || new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      location: body.location || "Studio",
      featured: Boolean(body.featured),
      aspectRatio: body.aspectRatio || "portrait",
      description: body.description || "",
      story: body.story || "",
      images: body.images || [],
      tags: body.tags || [],
    });
    return NextResponse.json({ success: true, data: newProject }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

