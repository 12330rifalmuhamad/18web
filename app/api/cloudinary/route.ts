import { NextResponse } from "next/server";
import {
  getCloudinaryFolderAssets,
  getCloudinaryUploadSignature,
  uploadToCloudinary,
} from "@/lib/cloudinary";

export const maxDuration = 60;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const folder = searchParams.get("folder") || "public/18web";
    const action = searchParams.get("action");

    if (action === "sign") {
      const signPayload = getCloudinaryUploadSignature(folder);
      return NextResponse.json({ success: true, data: signPayload });
    }

    const assets = await getCloudinaryFolderAssets(folder);
    return NextResponse.json({
      success: true,
      folder,
      count: assets.length,
      data: assets,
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
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const folder = (formData.get("folder") as string) || "public/18web";

      if (!file) {
        return NextResponse.json(
          { success: false, error: "No file provided" },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const uploadResult = await uploadToCloudinary(buffer, folder);

      return NextResponse.json({
        success: true,
        data: uploadResult,
      });
    }

    // Direct JSON upload
    const body = await req.json();
    if (!body.file) {
      return NextResponse.json(
        { success: false, error: "Missing file payload" },
        { status: 400 }
      );
    }

    const folder = body.folder || "public/18web";
    const result = await uploadToCloudinary(body.file, folder);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

