"use client";

import { useEffect, useRef, useState } from "react";
import { Crop, Loader2, Star, Upload, X } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { ImageCropModal } from "@/components/admin/ImageCropModal";
import { useTranslation } from "@/context/TranslationContext";
import { optimizeImage } from "@/lib/imageUrl";
import { deleteUploadedImage, uploadImage } from "@/lib/uploadImage";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  value: string[];
  onChange: (value: string[]) => void;
  onUploadingChange?: (uploading: boolean) => void;
  maxFiles?: number;
  compact?: boolean;
  aspect?: number;
}

const ACTION_CLASS =
  "flex h-7 w-7 items-center justify-center rounded-full bg-background/90 shadow-sm transition-colors disabled:opacity-50";

export function ImageUpload({ value, onChange, onUploadingChange, maxFiles = 4, compact = false, aspect = 1 }: ImageUploadProps) {
  const { t } = useTranslation();
  const [isUploading, setIsUploading] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  // Uploads finish later, so they must call the parent's newest handler.
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  const runUpload = async (upload: () => Promise<void>) => {
    setIsUploading(true);
    onUploadingChange?.(true);
    try {
      await upload();
    } finally {
      setIsUploading(false);
      onUploadingChange?.(false);
    }
  };

  const onDrop = (files: File[]) => {
    if (files.length === 0) return;
    if (value.length + files.length > maxFiles) {
      toast.error(t("common.maxImages", { count: maxFiles }));
      return;
    }
    runUpload(async () => {
      const results = await Promise.allSettled(files.map(uploadImage));
      const urls = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
      if (urls.length > 0) onChangeRef.current([...new Set([...value, ...urls])]);
      if (urls.length < files.length) toast.error(t("common.imageUploadFailed"));
    });
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpeg", ".jpg", ".png", ".webp"] },
    disabled: isUploading || value.length >= maxFiles,
  });

  const removeImage = (url: string) => {
    onChange(value.filter((img) => img !== url));
    // Best-effort cleanup; the photo is already off the product.
    deleteUploadedImage(url).catch(() => {});
  };

  const handleCropConfirm = (blob: Blob) => {
    const index = editingIndex;
    setEditingIndex(null);
    runUpload(async () => {
      try {
        const url = await uploadImage(blob);
        onChangeRef.current(value.map((img, i) => (i === index ? url : img)));
      } catch {
        toast.error(t("common.imageUploadFailed"));
      }
    });
  };

  const isSingle = maxFiles === 1;
  const tileSize = isSingle ? "w-28 h-36" : compact ? "h-24" : "aspect-[3/4]";
  const gridClass = isSingle ? "flex gap-3" : compact ? "grid grid-cols-4 gap-2" : "grid grid-cols-2 sm:grid-cols-4 gap-3";

  return (
    <div className={gridClass}>
      {value.map((url, idx) => (
        <div key={url} className={cn("relative overflow-hidden rounded-lg border border-border/30", tileSize)}>
          <img src={optimizeImage(url, 400)} alt="" loading="lazy" className="h-full w-full object-cover" />
          <div className="absolute right-1 top-1 flex flex-col gap-1">
            <button
              type="button"
              disabled={isUploading}
              onClick={() => removeImage(url)}
              className={cn(ACTION_CLASS, "hover:bg-destructive hover:text-white")}
              aria-label={t("common.removeImage")}
              title={t("common.removeImage")}
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={isUploading}
              onClick={() => setEditingIndex(idx)}
              className={cn(ACTION_CLASS, "hover:bg-primary hover:text-primary-foreground")}
              aria-label={t("common.cropImage")}
              title={t("common.cropImage")}
            >
              <Crop className="h-3.5 w-3.5" />
            </button>
          </div>
          {!isSingle && (idx === 0 ? (
            <span className="absolute inset-x-0 bottom-0 bg-primary/90 py-1 text-center text-xs font-medium text-primary-foreground">
              {t("common.mainImage")}
            </span>
          ) : (
            <button
              type="button"
              disabled={isUploading}
              onClick={() => onChange([url, ...value.filter((img) => img !== url)])}
              className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-background/90 py-1 text-xs font-medium transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-50"
            >
              <Star className="h-3 w-3" /> {t("common.makeMainImage")}
            </button>
          ))}
        </div>
      ))}

      {value.length < maxFiles && (
        <div
          {...getRootProps()}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-2 text-center text-sm text-muted-foreground transition-colors",
            tileSize,
            isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-secondary/20",
            !isSingle && !compact && value.length === 0 && "col-span-full aspect-auto h-44"
          )}
        >
          <input {...getInputProps()} />
          {isUploading ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : <Upload className="h-5 w-5" />}
          <span>{isUploading ? t("common.uploadingImages") : isDragActive ? t("common.drop") : t("common.addImages")}</span>
        </div>
      )}

      <ImageCropModal
        imageSrc={editingIndex === null ? null : value[editingIndex]}
        aspect={aspect}
        onCancel={() => setEditingIndex(null)}
        onConfirm={handleCropConfirm}
      />
    </div>
  );
}
