import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "dn4bhcsuh",
  api_key: process.env.CLOUDINARY_API_KEY || "185478211988285",
  api_secret: process.env.CLOUDINARY_API_SECRET || "MooW-V29rni3cxgEXdYMjyMxxyE",
  secure: true,
});

export interface CloudinaryAsset {
  public_id: string;
  secure_url: string;
  format: string;
  width: number;
  height: number;
  created_at: string;
}

export async function getCloudinaryFolderAssets(folder: string = "18web"): Promise<CloudinaryAsset[]> {
  try {
    // Search for assets in the specified folder
    const result = await cloudinary.search
      .expression(`folder:${folder}/* OR folder:${folder}`)
      .sort_by("created_at", "desc")
      .max_results(100)
      .execute();

    if (result && result.resources && result.resources.length > 0) {
      return result.resources.map((res: any) => ({
        public_id: res.public_id,
        secure_url: res.secure_url,
        format: res.format,
        width: res.width,
        height: res.height,
        created_at: res.created_at,
      }));
    }

    // Fallback: list by prefix if search has 0 results
    const prefixResult = await cloudinary.api.resources({
      type: "upload",
      prefix: folder,
      max_results: 100,
    });

    return (prefixResult.resources || []).map((res: any) => ({
      public_id: res.public_id,
      secure_url: res.secure_url,
      format: res.format,
      width: res.width,
      height: res.height,
      created_at: res.created_at,
    }));
  } catch (err) {
    console.warn("Cloudinary folder search warning:", err);
    // Return empty array if folder is newly created or empty
    return [];
  }
}

export async function uploadToCloudinary(
  fileBase64OrBuffer: string,
  folder: string = "18web"
): Promise<{ secure_url: string; public_id: string }> {
  const uploadResponse = await cloudinary.uploader.upload(fileBase64OrBuffer, {
    folder: folder,
    resource_type: "auto",
  });
  return {
    secure_url: uploadResponse.secure_url,
    public_id: uploadResponse.public_id,
  };
}

export default cloudinary;

