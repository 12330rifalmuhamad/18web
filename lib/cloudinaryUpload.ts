export interface UploadedCloudinaryAsset {
  public_id: string;
  secure_url: string;
  format: string;
  width: number;
  height: number;
  created_at: string;
}

export type UploadItemStatus =
  | "queued"
  | "compressing"
  | "uploading"
  | "done"
  | "error";

export interface UploadQueueItem {
  id: string;
  file: File;
  fileName: string;
  fileSize: number;
  previewUrl: string;
  progress: number;
  status: UploadItemStatus;
  error?: string;
  asset?: UploadedCloudinaryAsset;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Optimizes oversized (>9MB) image files in browser so they fit Cloudinary 10MB limit cleanly.
 */
export async function prepareImageForUpload(file: File): Promise<File> {
  const MAX_BYTES = 9 * 1024 * 1024;
  if (!file.type.startsWith("image/") || file.size <= MAX_BYTES) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const MAX_DIM = 3840;
      let { width, height } = img;
      if (width > MAX_DIM || height > MAX_DIM) {
        const ratio = Math.min(MAX_DIM / width, MAX_DIM / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      const tryEncode = (quality: number) => {
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            if (blob.size > MAX_BYTES && quality > 0.72) {
              tryEncode(quality - 0.08);
              return;
            }
            const cleanName = file.name.replace(/\.[^.]+$/, "") + ".jpg";
            resolve(new File([blob], cleanName, { type: "image/jpeg" }));
          },
          "image/jpeg",
          quality
        );
      };
      tryEncode(0.92);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

function postFormDataWithProgress<T>(
  url: string,
  formData: FormData,
  onProgress?: (pct: number) => void
): Promise<{ status: number; data: T }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && onProgress) {
        const pct = Math.min(99, Math.max(1, Math.round((ev.loaded / ev.total) * 100)));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText || "{}");
        resolve({ status: xhr.status, data: parsed });
      } catch {
        reject(new Error(`Server response invalid (HTTP ${xhr.status})`));
      }
    };

    xhr.onerror = () => reject(new Error("Koneksi upload terputus"));
    xhr.onabort = () => reject(new Error("Upload dibatalkan"));
    xhr.send(formData);
  });
}

/**
 * Uploads a single photo to Cloudinary (signed direct upload with XHR progress + /api/cloudinary fallback).
 */
export async function uploadPhotoWithProgress(
  file: File,
  options?: {
    folder?: string;
    onStage?: (stage: "compressing" | "uploading") => void;
    onProgress?: (pct: number) => void;
  }
): Promise<UploadedCloudinaryAsset> {
  const folder = options?.folder || "public/18web";

  options?.onStage?.("compressing");
  options?.onProgress?.(5);
  const readyFile = await prepareImageForUpload(file);

  options?.onStage?.("uploading");
  options?.onProgress?.(10);

  // 1. Try direct signed Cloudinary upload (bypasses proxy body size limit)
  try {
    const signRes = await fetch(
      `/api/cloudinary?action=sign&folder=${encodeURIComponent(folder)}`
    );
    if (signRes.ok) {
      const signJson = await signRes.json();
      if (signJson.success && signJson.data) {
        const s = signJson.data;
        const fd = new FormData();
        fd.append("file", readyFile);
        fd.append("api_key", s.apiKey);
        fd.append("timestamp", String(s.timestamp));
        fd.append("signature", s.signature);
        fd.append("folder", s.folder);
        fd.append("asset_folder", s.asset_folder);
        fd.append("use_filename", s.use_filename);
        fd.append("unique_filename", s.unique_filename);

        const res = await postFormDataWithProgress<{
          public_id?: string;
          secure_url?: string;
          format?: string;
          width?: number;
          height?: number;
          created_at?: string;
          error?: { message?: string };
        }>(
          `https://api.cloudinary.com/v1_1/${s.cloudName}/image/upload`,
          fd,
          options?.onProgress
        );

        if (res.status >= 200 && res.status < 300 && res.data?.secure_url && res.data?.public_id) {
          options?.onProgress?.(100);
          return {
            public_id: res.data.public_id,
            secure_url: res.data.secure_url,
            format: res.data.format || "jpg",
            width: res.data.width || 0,
            height: res.data.height || 0,
            created_at: res.data.created_at || new Date().toISOString(),
          };
        }
      }
    }
  } catch {
    // Fallback to Next.js API route
  }

  // 2. Fallback via /api/cloudinary proxy with XHR progress
  const proxyFd = new FormData();
  proxyFd.append("file", readyFile);
  proxyFd.append("folder", folder);

  const proxyRes = await postFormDataWithProgress<{
    success?: boolean;
    error?: string;
    data?: UploadedCloudinaryAsset;
  }>("/api/cloudinary", proxyFd, options?.onProgress);

  if (proxyRes.status === 413) {
    throw new Error("File terlalu besar untuk server proxy (HTTP 413).");
  }
  if (
    proxyRes.status < 200 ||
    proxyRes.status >= 300 ||
    !proxyRes.data?.success ||
    !proxyRes.data?.data?.secure_url
  ) {
    throw new Error(proxyRes.data?.error || `Upload gagal (HTTP ${proxyRes.status})`);
  }

  options?.onProgress?.(100);
  const d = proxyRes.data.data;
  return {
    public_id: d.public_id,
    secure_url: d.secure_url,
    format: d.format || "jpg",
    width: d.width || 0,
    height: d.height || 0,
    created_at: d.created_at || new Date().toISOString(),
  };
}
