"use client";

import { useRef, useState } from "react";
import { format } from "date-fns";
import { Camera, Loader2, TriangleAlert, X } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DAMAGE_PHOTO_ALLOWED_TYPES,
  DAMAGE_REPORT_DESCRIPTION_MAX_LENGTH,
  DAMAGE_REPORT_MAX_PHOTOS,
  UPLOAD_MAX_FILE_BYTES,
} from "@/constants/constants";
import { useTranslation } from "@/context/TranslationContext";
import { getErrorMessage } from "@/lib/errors";
import { useDamageReportStore } from "@/store/damageReportStore";

interface DamageReportModalProps {
  orderId: string;
  productId: string;
  productName: string;
  deadline: Date;
}

interface Photo {
  file: File;
  url: string;
}

export function DamageReportModal({ orderId, productId, productName, deadline }: DamageReportModalProps) {
  const { t } = useTranslation();
  const submitReport = useDamageReportStore((s) => s.submitReport);
  const fileInput = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOpenChange = (next: boolean) => {
    if (isSubmitting) return;
    setOpen(next);
    if (!next) setError("");
  };

  const addPhotos = (files: File[]) => {
    const valid = files.filter((f) => DAMAGE_PHOTO_ALLOWED_TYPES.has(f.type) && f.size <= UPLOAD_MAX_FILE_BYTES);
    const accepted = valid.slice(0, DAMAGE_REPORT_MAX_PHOTOS - photos.length);

    if (files.some((f) => !DAMAGE_PHOTO_ALLOWED_TYPES.has(f.type))) setError(t("api.damageInvalidPhoto"));
    else if (valid.length < files.length) setError(t("api.damagePhotoTooLarge"));
    else if (accepted.length < valid.length) setError(t("api.damageTooManyPhotos", { max: DAMAGE_REPORT_MAX_PHOTOS }));
    else setError("");

    setPhotos([...photos, ...accepted.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  };

  const removePhoto = (url: string) => {
    URL.revokeObjectURL(url);
    setPhotos(photos.filter((p) => p.url !== url));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return setError(t("api.damageDescriptionRequired"));
    if (photos.length === 0) return setError(t("api.damagePhotosRequired"));

    setError("");
    setIsSubmitting(true);
    try {
      await submitReport({ orderId, productId, description: description.trim(), photos: photos.map((p) => p.file) });
      toast.success(t("damageReport.success"));
      photos.forEach((p) => URL.revokeObjectURL(p.url));
      setPhotos([]);
      setDescription("");
      setOpen(false);
    } catch (err) {
      setError(getErrorMessage(err, t("api.damageFailed")));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger>
        <Button variant="outline" size="sm" className="text-spaced-bold gap-2">
          <TriangleAlert className="w-3 h-3" /> {t("damageReport.button")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto bg-background border-none">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl tracking-tight pr-8">{t("damageReport.title")}</DialogTitle>
          <DialogDescription>{t("damageReport.subtitle", { name: productName })}</DialogDescription>
          <p className="text-xs text-primary font-medium">
            {t("damageReport.deadline", { date: format(deadline, "d MMM yyyy, h:mm a") })}
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor={`damage-${productId}`}>{t("damageReport.description")}</Label>
            <Textarea
              id={`damage-${productId}`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={DAMAGE_REPORT_DESCRIPTION_MAX_LENGTH}
              placeholder={t("damageReport.placeholder")}
              disabled={isSubmitting}
              className="min-h-28"
            />
            <p className="text-right text-xs text-muted-foreground tabular-nums">
              {description.length}/{DAMAGE_REPORT_DESCRIPTION_MAX_LENGTH}
            </p>
          </div>

          <div className="space-y-2">
            <Label>{t("damageReport.photos")}</Label>
            <div className="grid grid-cols-4 gap-2">
              {photos.map((photo) => (
                <div key={photo.url} className="relative aspect-square rounded-sm overflow-hidden bg-secondary/30">
                  <img src={photo.url} alt={photo.file.name} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(photo.url)}
                    disabled={isSubmitting}
                    aria-label={t("common.removeImage")}
                    className="absolute top-1 right-1 rounded-full bg-background/90 p-1"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {photos.length < DAMAGE_REPORT_MAX_PHOTOS && (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  disabled={isSubmitting}
                  className="aspect-square rounded-sm border border-dashed border-border flex flex-col items-center justify-center gap-1 text-xs text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  <Camera className="w-5 h-5" />
                  {t("damageReport.addPhoto")}
                </button>
              )}
            </div>
            <input
              ref={fileInput}
              type="file"
              accept={[...DAMAGE_PHOTO_ALLOWED_TYPES].join(",")}
              multiple
              hidden
              onChange={(e) => {
                addPhotos(Array.from(e.target.files ?? []));
                e.target.value = "";
              }}
            />
          </div>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? t("damageReport.submitting") : t("damageReport.submit")}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
