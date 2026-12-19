import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getSocialPosts,
  createSocialPost,
  updateSocialPost,
  deleteSocialPost,
} from "@/lib/store";

const slotSchema = z.object({
  id: z.string().min(1),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  url: z.string(),
  objectPosX: z.number().optional(),
  objectPosY: z.number().optional(),
  zoom: z.number().optional(),
  borderRadius: z.number().optional(),
  shadow: z.boolean().optional(),
});

const textLayerSchema = z.object({
  id: z.string().min(1),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  text: z.string(),
  fontFamily: z.enum(["sans", "serif", "display", "mono"]),
  fontSize: z.number(),
  lineHeight: z.number(),
  letterSpacing: z.number(),
  bold: z.boolean().optional(),
  italic: z.boolean().optional(),
  uppercase: z.boolean().optional(),
  align: z.enum(["left", "center", "right"]).optional(),
  color: z.string(),
  bgColor: z.string().optional(),
});

const logoSchema = z.object({
  show: z.boolean(),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  tone: z.enum(["white", "olive", "forest", "dark"]),
});

const slideSchema = z.object({
  id: z.string().min(1),
  bgColor: z.string(),
  slots: z.array(slotSchema),
  texts: z.array(textLayerSchema),
  logo: logoSchema,
});

const TEMPLATE_ENUM = z.enum([
  "title-olive",
  "title-white",
  "title-dark",
  "photo-title-bottom",
  "photo-title-center",
  "collage-3x3",
  "collage-2x3",
  "collage-2x2",
  "collage-1-2",
  "collage-top-bottom2",
  "collage-1-3",
  "collage-filmstrip",
  "dual-layered",
  "split-vertical",
  "polaroid-caption",
  "magazine-duo",
  "framed-single",
  "full-bleed",
  "blank",
]);

const createSocialSchema = z.object({
  title: z.string().min(1, "Judul konten wajib diisi"),
  format: z.enum(["4:5", "1:1", "9:16"]).optional().default("4:5"),
  templateType: TEMPLATE_ENUM.optional().default("title-olive"),
  status: z
    .enum(["draft", "ready", "scheduled", "published"])
    .optional()
    .default("draft"),
  scheduledDate: z.string().optional().default(""),
  caption: z.string().optional().default(""),
  hashtags: z.string().optional().default(""),
  slides: z.array(slideSchema).min(1),
  thumbnailUrl: z.string().optional().default(""),
  order: z.number().optional().default(0),
});

const patchSocialSchema = z.object({
  id: z.string().min(1, "Post ID wajib diisi"),
  title: z.string().min(1).optional(),
  format: z.enum(["4:5", "1:1", "9:16"]).optional(),
  templateType: TEMPLATE_ENUM.optional(),
  status: z.enum(["draft", "ready", "scheduled", "published"]).optional(),
  scheduledDate: z.string().optional(),
  caption: z.string().optional(),
  hashtags: z.string().optional(),
  slides: z.array(slideSchema).min(1).optional(),
  thumbnailUrl: z.string().optional(),
  order: z.number().optional(),
});

export async function GET() {
  try {
    const posts = await getSocialPosts();
    return NextResponse.json({ success: true, data: posts });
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
    const parsed = createSocialSchema.parse(body);
    const created = await createSocialPost(parsed);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: error.issues[0]?.message || "Validasi gagal",
          errors: error.issues,
        },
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
    const { id, ...patchData } = patchSocialSchema.parse(body);
    const updated = await updateSocialPost(id, patchData);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Post tidak ditemukan" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: error.issues[0]?.message || "Validasi gagal",
          errors: error.issues,
        },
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
        { success: false, error: "Post ID wajib diisi" },
        { status: 400 }
      );
    }
    const ok = await deleteSocialPost(id);
    return NextResponse.json({ success: ok });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
