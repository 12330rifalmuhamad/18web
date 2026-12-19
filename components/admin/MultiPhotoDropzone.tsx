"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  CheckCircle2,
  Loader2,
  RotateCcw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import {
  formatFileSize,
  UploadedCloudinaryAsset,
  UploadQueueItem,
  uploadPhotoWithProgress,
} from "@/lib/cloudinaryUpload";

export interface MultiPhotoDropzoneHandle {
  enqueueFiles: (files: FileList | File[]) => void;
}

interface MultiPhotoDropzoneProps {
  folder?: string;
  variant?: "dark" | "light";
  compact?: boolean;
  title?: string;
  subtitle?: string;
  onFileUploaded?: (asset: UploadedCloudinaryAsset) => void;
  onBatchComplete?: (assets: UploadedCloudinaryAsset[]) => Promise<void> | void;
  onError?: (message: string) => void;
}

const MAX_CONCURRENT_UPLOADS = 3;

const MultiPhotoDropzone = forwardRef<
  MultiPhotoDropzoneHandle,
  MultiPhotoDropzoneProps
>(function MultiPhotoDropzone(
  {
    folder = "public/18web",
    variant = "dark",
    compact = false,
    title = "Tarik & Lepas Foto ke Sini",
    subtitle = "Bisa pilih atau drop banyak foto sekaligus",
    onFileUploaded,
    onBatchComplete,
    onError,
  },
  ref
) {
  const [isDragging, setIsDragging] = useState(false);
  const [queue, setQueue] = useState<UploadQueueItem[]>([]);
  const dragDepthRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const activeCountRef = useRef(0);
  const batchSuccessRef = useRef<UploadedCloudinaryAsset[]>([]);
  const previewUrlsRef = useRef<Set<string>>(new Set());

  // Clean up object URLs on unmount
  useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  const updateItem = useCallback(
    (id: string, patch: Partial<UploadQueueItem>) => {
      setQueue((prev) =>
        prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
      );
    },
    []
  );

  const runQueue = useCallback(
    (itemsToRun: UploadQueueItem[]) => {
      if (itemsToRun.length === 0) return;
      const pending = [...itemsToRun];

      const processNext = async () => {
        while (pending.length > 0 && activeCountRef.current < MAX_CONCURRENT_UPLOADS) {
          const next = pending.shift();
          if (!next) break;

          activeCountRef.current += 1;
          try {
            const asset = await uploadPhotoWithProgress(next.file, {
              folder,
              onStage: (stage) => {
                updateItem(next.id, { status: stage });
              },
              onProgress: (pct) => {
                updateItem(next.id, { progress: pct });
              },
            });

            updateItem(next.id, {
              status: "done",
              progress: 100,
              asset,
            });
            batchSuccessRef.current.push(asset);
            onFileUploaded?.(asset);
          } catch (err) {
            const message = (err as Error).message || "Upload gagal";
            updateItem(next.id, {
              status: "error",
              progress: 0,
              error: message,
            });
            onError?.(`${next.fileName}: ${message}`);
          } finally {
            activeCountRef.current -= 1;
            if (activeCountRef.current === 0 && pending.length === 0) {
              const completed = [...batchSuccessRef.current];
              batchSuccessRef.current = [];
              if (completed.length > 0) {
                await onBatchComplete?.(completed);
              }
            }
          }
        }
      };

      const workers = Math.min(MAX_CONCURRENT_UPLOADS, itemsToRun.length);
      for (let i = 0; i < workers; i++) {
        void processNext();
      }
    },
    [folder, onBatchComplete, onError, onFileUploaded, updateItem]
  );

  const enqueueFiles = useCallback(
    (rawFiles: FileList | File[]) => {
      const imageFiles = Array.from(rawFiles).filter(
        (f) =>
          f.type.startsWith("image/") ||
          /\.(jpe?g|png|webp|gif|heic|avif)$/i.test(f.name)
      );

      if (imageFiles.length === 0) {
        onError?.("Pilih file gambar (JPG, PNG, WEBP) untuk diupload.");
        return;
      }

      const newItems: UploadQueueItem[] = imageFiles.map((file, idx) => {
        const previewUrl = URL.createObjectURL(file);
        previewUrlsRef.current.add(previewUrl);
        return {
          id: `up-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          file,
          fileName: file.name,
          fileSize: file.size,
          previewUrl,
          progress: 0,
          status: "queued",
        };
      });

      setQueue((prev) => [...newItems, ...prev]);
      runQueue(newItems);
    },
    [onError, runQueue]
  );

  useImperativeHandle(ref, () => ({ enqueueFiles }), [enqueueFiles]);

  const handleRetryItem = (item: UploadQueueItem) => {
    updateItem(item.id, { status: "queued", progress: 0, error: undefined });
    runQueue([{ ...item, status: "queued", progress: 0, error: undefined }]);
  };

  const handleClearFinished = () => {
    setQueue((prev) => {
      const keep: UploadQueueItem[] = [];
      for (const it of prev) {
        if (it.status === "done") {
          URL.revokeObjectURL(it.previewUrl);
          previewUrlsRef.current.delete(it.previewUrl);
        } else {
          keep.push(it);
        }
      }
      return keep;
    });
  };

  const activeUploads = queue.filter(
    (it) =>
      it.status === "queued" ||
      it.status === "compressing" ||
      it.status === "uploading"
  ).length;
  const doneUploads = queue.filter((it) => it.status === "done").length;

  const isDark = variant === "dark";

  return (
    <div className="space-y-2.5">
      {/* Drag & Drop Target Area */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          e.stopPropagation();
          dragDepthRef.current += 1;
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          e.dataTransfer.dropEffect = "copy";
          if (!isDragging) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
          if (dragDepthRef.current === 0) {
            setIsDragging(false);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          dragDepthRef.current = 0;
          setIsDragging(false);
          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            enqueueFiles(e.dataTransfer.files);
          }
        }}
        className={`relative rounded-sm border-2 border-dashed transition-all cursor-pointer select-none flex flex-col items-center justify-center text-center ${
          compact ? "px-3 py-4 gap-1.5" : "px-5 py-7 gap-2"
        } ${
          isDragging
            ? isDark
              ? "border-emerald-400 bg-emerald-500/15 scale-[1.01]"
              : "border-forest bg-forest/10 scale-[1.005]"
            : isDark
            ? "border-white/20 bg-[#18191B] hover:border-emerald-400/70 hover:bg-[#1e2125]"
            : "border-black/20 dark:border-white/20 bg-offwhite-alt dark:bg-noir-900 hover:border-forest"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              enqueueFiles(e.target.files);
              e.target.value = "";
            }
          }}
          className="hidden"
        />

        <div
          className={`rounded-full flex items-center justify-center ${
            compact ? "w-8 h-8" : "w-10 h-10"
          } ${
            isDragging
              ? "bg-emerald-500 text-white"
              : isDark
              ? "bg-[#475A34]/35 text-emerald-300"
              : "bg-forest/10 text-forest"
          }`}
        >
          <UploadCloud size={compact ? 16 : 20} />
        </div>

        <div className="space-y-0.5">
          <p
            className={`font-medium leading-tight ${
              compact ? "text-[11px]" : "text-xs sm:text-sm"
            } ${isDark ? "text-white" : "text-noir-900 dark:text-offwhite"}`}
          >
            {isDragging ? "Lepaskan foto untuk upload!" : title}
          </p>
          <p
            className={`${compact ? "text-[10px]" : "text-[11px]"} ${
              isDark ? "text-neutral-400" : "text-noir-500 dark:text-noir-400"
            }`}
          >
            {subtitle}
          </p>
        </div>

        {!compact && (
          <span className="mt-1 inline-flex items-center px-3 py-1 rounded-sm bg-forest text-white text-[10px] uppercase tracking-[0.15em] font-medium">
            Pilih Multi Foto
          </span>
        )}
      </div>

      {/* Per-Photo Upload Progress List */}
      {queue.length > 0 && (
        <div
          className={`rounded-sm border overflow-hidden ${
            isDark
              ? "border-white/10 bg-[#18191B]"
              : "border-black/10 dark:border-white/10 bg-white dark:bg-noir-900"
          }`}
        >
          <div
            className={`px-3 py-2 border-b flex items-center justify-between text-[10px] font-mono ${
              isDark
                ? "border-white/10 text-neutral-300"
                : "border-black/10 dark:border-white/10 text-noir-600 dark:text-noir-300"
            }`}
          >
            <div className="flex items-center gap-1.5">
              {activeUploads > 0 && (
                <Loader2 size={11} className="animate-spin text-emerald-400" />
              )}
              <span>
                {activeUploads > 0
                  ? `Mengupload ${activeUploads} foto (${doneUploads}/${queue.length} selesai)`
                  : `Upload Selesai (${doneUploads}/${queue.length})`}
              </span>
            </div>

            {doneUploads > 0 && (
              <button
                type="button"
                onClick={handleClearFinished}
                className="inline-flex items-center gap-1 text-[10px] text-neutral-400 hover:text-red-400 transition-colors"
              >
                <Trash2 size={10} />
                <span>Bersihkan</span>
              </button>
            )}
          </div>

          <div
            className={`divide-y overflow-y-auto ${
              compact ? "max-h-44" : "max-h-64"
            } ${
              isDark
                ? "divide-white/5"
                : "divide-black/5 dark:divide-white/5"
            }`}
          >
            {queue.map((item) => {
              const isError = item.status === "error";
              const isDone = item.status === "done";
              return (
                <div
                  key={item.id}
                  className="px-2.5 py-2 flex items-center gap-2.5"
                >
                  {/* Thumbnail */}
                  <div className="w-9 h-9 rounded-sm overflow-hidden bg-neutral-800 shrink-0 relative border border-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.previewUrl}
                      alt={item.fileName}
                      className="w-full h-full object-cover"
                    />
                    {!isDone && !isError && (
                      <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                        <Loader2 size={13} className="animate-spin text-white" />
                      </div>
                    )}
                  </div>

                  {/* Name + Per-File Progress Bar */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-medium truncate ${
                          isDark
                            ? "text-white"
                            : "text-noir-900 dark:text-offwhite"
                        }`}
                        title={item.fileName}
                      >
                        {item.fileName}
                      </span>
                      <span
                        className={`text-[10px] font-mono shrink-0 ${
                          isError
                            ? "text-red-400"
                            : isDone
                            ? "text-emerald-400"
                            : isDark
                            ? "text-neutral-300"
                            : "text-noir-500"
                        }`}
                      >
                        {item.status === "queued" && "Antre"}
                        {item.status === "compressing" && "Optimasi..."}
                        {item.status === "uploading" && `${item.progress}%`}
                        {item.status === "done" && "100%"}
                        {item.status === "error" && "Gagal"}
                      </span>
                    </div>

                    {/* Progress Track */}
                    <div
                      className={`h-1.5 w-full rounded-full overflow-hidden ${
                        isDark ? "bg-white/10" : "bg-black/10 dark:bg-white/10"
                      }`}
                    >
                      <div
                        style={{ width: `${item.progress}%` }}
                        className={`h-full transition-all duration-200 rounded-full ${
                          isError
                            ? "bg-red-500"
                            : isDone
                            ? "bg-emerald-500"
                            : "bg-[#475A34]"
                        }`}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400">
                      <span>{formatFileSize(item.fileSize)}</span>
                      {item.error && (
                        <span className="text-red-400 truncate max-w-[160px]">
                          {item.error}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Status Icon / Retry */}
                  <div className="shrink-0">
                    {isDone ? (
                      <CheckCircle2 size={15} className="text-emerald-400" />
                    ) : isError ? (
                      <button
                        type="button"
                        onClick={() => handleRetryItem(item)}
                        className="p-1 rounded hover:bg-red-500/20 text-red-400"
                        title="Coba Upload Lagi"
                      >
                        <RotateCcw size={13} />
                      </button>
                    ) : (
                      <span className="text-[10px] font-mono text-emerald-400">
                        {item.progress}%
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});

export default MultiPhotoDropzone;
