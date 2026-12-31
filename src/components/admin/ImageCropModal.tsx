"use client";

import { useRef, useState, type CSSProperties } from "react";
import { ReactCrop, centerCrop, convertToPixelCrop, makeAspectCrop, type PercentCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/TranslationContext";
import { getCroppedImageBlob } from "@/lib/cropImage";

const HANDLE_STYLE = {
  "--rc-drag-handle-size": "18px",
  "--rc-drag-handle-mobile-size": "28px",
  "--rc-drag-handle-bg-colour": "#ffffff",
} as CSSProperties;

interface ImageCropModalProps {
  imageSrc: string | null;
  aspect?: number;
  onCancel: () => void;
  onConfirm: (blob: Blob) => void;
}

export function ImageCropModal({ imageSrc, aspect = 1, onCancel, onConfirm }: ImageCropModalProps) {
  const { t } = useTranslation();
  const imageRef = useRef<HTMLImageElement>(null);
  const [crop, setCrop] = useState<PercentCrop>();
  const [isSaving, setIsSaving] = useState(false);

  // Starts with the largest area that fits the photo.
  const selectAll = ({ naturalWidth: width, naturalHeight: height }: HTMLImageElement) => {
    const size = width / height > aspect ? { height: 100 } : { width: 100 };
    setCrop(centerCrop(makeAspectCrop({ unit: "%", ...size }, aspect, width, height), width, height));
  };

  const close = () => {
    setCrop(undefined);
    onCancel();
  };

  const handleConfirm = async () => {
    const image = imageRef.current;
    if (!imageSrc || !crop || !image) return;
    setIsSaving(true);
    try {
      const { x, y, width, height } = convertToPixelCrop(crop, image.naturalWidth, image.naturalHeight);
      const blob = await getCroppedImageBlob(imageSrc, {
        x: Math.round(x),
        y: Math.round(y),
        width: Math.round(width),
        height: Math.round(height),
      });
      setCrop(undefined);
      onConfirm(blob);
    } catch {
      toast.error(t("common.imageUploadFailed"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={!!imageSrc} onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-lg p-0 border-none bg-background rounded-xl overflow-hidden">
        <DialogTitle className="px-6 pt-6 text-lg font-heading">{t("common.adjustImage")}</DialogTitle>

        <div className="flex min-h-40 items-center justify-center bg-black/90 p-5">
          {imageSrc && (
            <ReactCrop
              crop={crop}
              aspect={aspect}
              minWidth={40}
              keepSelection
              ruleOfThirds
              disabled={isSaving}
              onChange={(_pixels, percent) => setCrop(percent)}
              className="max-h-[55vh]"
              style={HANDLE_STYLE}
            >
              <img ref={imageRef} src={imageSrc} alt="" crossOrigin="anonymous" onLoad={(e) => selectAll(e.currentTarget)} />
            </ReactCrop>
          )}
        </div>

        <div className="flex gap-3 px-6 pb-6">
          <Button type="button" className="flex-1 text-spaced h-10" onClick={handleConfirm} disabled={isSaving || !crop}>
            {isSaving ? t("common.saving") : t("common.apply")}
          </Button>
          <Button type="button" variant="ghost" className="h-10 px-8" onClick={close}>
            {t("common.cancel")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
