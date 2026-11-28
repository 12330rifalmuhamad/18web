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

export async function getCloudinaryFolderAssets(folder: string = "public/18web"): Promise<CloudinaryAsset[]> {
  try {
    // Normalize target folder to include public/
    const targetFolder = folder.startsWith("public/") ? folder : `public/${folder}`;
    const legacyFolder = folder.replace(/^public\//, "");

    // 1. Search expression matching asset_folder or folder prefix
    const result = await cloudinary.search
      .expression(`asset_folder:"${targetFolder}" OR asset_folder:"${legacyFolder}" OR folder:"${targetFolder}/*" OR folder:"${legacyFolder}/*"`)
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

    // 2. Fallback: query resources_by_asset_folder
    try {
      const assetFolderResult = await cloudinary.api.resources_by_asset_folder(targetFolder, {
        max_results: 100,
      });
      if (assetFolderResult.resources && assetFolderResult.resources.length > 0) {
        return assetFolderResult.resources.map((res: any) => ({
          public_id: res.public_id,
          secure_url: res.secure_url,
          format: res.format,
          width: res.width,
          height: res.height,
          created_at: res.created_at,
        }));
      }
    } catch {
      // Continue to prefix fallback
    }

    // 3. Fallback: list by prefix
    const prefixResult = await cloudinary.api.resources({
      type: "upload",
      prefix: targetFolder,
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
    return [];
  }
}

export async function uploadToCloudinary(
  fileBase64OrBuffer: string,
  folder: string = "public/18web"
): Promise<{ secure_url: string; public_id: string; asset_folder?: string }> {
  const targetFolder = folder.startsWith("public/") ? folder : `public/${folder}`;

  const uploadResponse = await cloudinary.uploader.upload(fileBase64OrBuffer, {
    folder: targetFolder,
    asset_folder: targetFolder,
    use_filename: true,
    unique_filename: true,
    resource_type: "auto",
  });
  return {
    secure_url: uploadResponse.secure_url,
    public_id: uploadResponse.public_id,
    asset_folder: uploadResponse.asset_folder,
  };
}

export default cloudinary;

