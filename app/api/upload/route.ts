import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;

      if (!file) {
        return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
      }

      // Convert file to base64 data URL for instant zero-dependency storage & display
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const mimeType = file.type || "image/jpeg";
      const base64Url = `data:${mimeType};base64,${buffer.toString("base64")}`;

      return NextResponse.json({
        success: true,
        url: base64Url,
        filename: file.name,
      });
    }

    // Direct JSON URL upload support
    const body = await req.json();
    if (body.url) {
      return NextResponse.json({
        success: true,
        url: body.url,
      });
    }

    return NextResponse.json({ success: false, error: "Invalid upload request" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

