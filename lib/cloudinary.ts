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
      .max_results(200)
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

export function getCloudinaryUploadSignature(folder: string = "public/18web") {
  const targetFolder = folder.startsWith("public/") ? folder : `public/${folder}`;
  const timestamp = Math.round(Date.now() / 1000);
  const paramsToSign = {
    timestamp,
    folder: targetFolder,
    asset_folder: targetFolder,
    use_filename: true,
    unique_filename: true,
  };
  const apiSecret = process.env.CLOUDINARY_API_SECRET || "MooW-V29rni3cxgEXdYMjyMxxyE";
  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "dn4bhcsuh",
    apiKey: process.env.CLOUDINARY_API_KEY || "185478211988285",
    timestamp,
    signature,
    folder: targetFolder,
    asset_folder: targetFolder,
    use_filename: "true",
    unique_filename: "true",
  };
}

export async function uploadToCloudinary(
  fileInput: string | Buffer,
  folder: string = "public/18web"
): Promise<{
  secure_url: string;
  public_id: string;
  asset_folder?: string;
  width?: number;
  height?: number;
  format?: string;
  created_at?: string;
}> {
  const targetFolder = folder.startsWith("public/") ? folder : `public/${folder}`;
  const options = {
    folder: targetFolder,
    asset_folder: targetFolder,
    use_filename: true,
    unique_filename: true,
    resource_type: "image" as const,
  };

  const uploadResponse = Buffer.isBuffer(fileInput)
    ? await new Promise<any>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
          if (error || !result) return reject(error || new Error("Cloudinary upload stream failed"));
          resolve(result);
        });
        stream.end(fileInput);
      })
    : await cloudinary.uploader.upload(fileInput, options);

  return {
    secure_url: uploadResponse.secure_url,
    public_id: uploadResponse.public_id,
    asset_folder: uploadResponse.asset_folder,
    width: uploadResponse.width,
    height: uploadResponse.height,
    format: uploadResponse.format,
    created_at: uploadResponse.created_at,
  };
}

export default cloudinary;

