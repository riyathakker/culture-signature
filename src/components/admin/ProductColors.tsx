"use client";

import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { ImageUpload } from "./ImageUpload";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MAX_PRODUCT_IMAGES } from "@/constants/constants";
import { useTranslation } from "@/context/TranslationContext";
import { hexToColorName } from "@/lib/colorName";
import { swatchStyle } from "@/lib/colorVariant";
import { cn } from "@/lib/utils";
import type { ColorVariant } from "@/types";

interface ProductColorsProps {
  colors: ColorVariant[];
  onChange: (update: (colors: ColorVariant[]) => ColorVariant[]) => void;
  onUploadingChange: (uploading: boolean) => void;
}

const autoName = (hex: string, hex2?: string | null) =>
  hex2 ? `${hexToColorName(hex)} & ${hexToColorName(hex2)}` : hexToColorName(hex);

const SWATCH_CLASS = "h-11 w-11 shrink-0 cursor-pointer rounded border border-border/50 bg-transparent p-0.5";

interface ColorEditorProps {
  color: ColorVariant;
  onUpdate: (patch: Partial<ColorVariant>) => void;
  onRemove: () => void;
  onUploadingChange: (uploading: boolean) => void;
}

function ColorEditor({ color, onUpdate, onRemove, onUploadingChange }: ColorEditorProps) {
  const { t } = useTranslation();

  // Keep the name in step with the picked color until a custom name is typed.
  const setHex = (hex: string, hex2?: string | null) => {
    const isAutoNamed = !color.name || color.name === autoName(color.hex, color.hex2);
    onUpdate({ hex, hex2, ...(isAutoNamed && { name: autoName(hex, hex2) }) });
  };

  return (
    <div className="space-y-4 rounded-lg border border-border/40 p-4">
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={color.hex}
          onChange={(e) => setHex(e.target.value, color.hex2)}
          className={SWATCH_CLASS}
          aria-label={t("admin.products.colors.pick")}
        />
        {color.hex2 ? (
          <div className="relative">
            <input
              type="color"
              value={color.hex2}
              onChange={(e) => setHex(color.hex, e.target.value)}
              className={SWATCH_CLASS}
              aria-label={t("admin.products.colors.second")}
            />
            <button
              type="button"
              onClick={() => setHex(color.hex, null)}
              className="absolute -right-2 -top-2 rounded-full border border-border bg-background p-0.5 text-muted-foreground hover:text-destructive"
              aria-label={t("admin.products.colors.removeSecond")}
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setHex(color.hex, "#ffffff")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-dashed border-primary/50 text-primary hover:bg-primary/5"
            aria-label={t("admin.products.colors.addSecond")}
            title={t("admin.products.colors.addSecond")}
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
        <Input
          placeholder={t("admin.products.colors.namePlaceholder")}
          aria-label={t("admin.products.colors.namePlaceholder")}
          value={color.name}
          onChange={(e) => onUpdate({ name: e.target.value })}
          className="h-11 min-w-0 flex-1 border-border/50"
        />
        <button
          type="button"
          onClick={onRemove}
          className="p-2 text-muted-foreground transition-colors hover:text-destructive"
          aria-label={t("admin.products.colors.remove")}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <div className="space-y-2">
        <Label className="text-sm font-medium">{t("admin.products.colors.images")}</Label>
        <ImageUpload
          value={color.images}
          onChange={(images) => onUpdate({ images })}
          onUploadingChange={onUploadingChange}
          maxFiles={MAX_PRODUCT_IMAGES}
          aspect={3 / 4}
        />
      </div>
    </div>
  );
}

export function ProductColors({ colors, onChange, onUploadingChange }: ProductColorsProps) {
  const { t } = useTranslation();
  const [activeIdx, setActiveIdx] = useState(0);
  const idx = Math.min(activeIdx, colors.length - 1);
  const color = colors[idx];

  const updateColor = (patch: Partial<ColorVariant>) =>
    onChange((prev) => prev.map((c, i) => (i === idx ? { ...c, ...patch } : c)));

  const addColor = () => {
    setActiveIdx(colors.length);
    onChange((prev) => [...prev, { name: hexToColorName("#000000"), hex: "#000000", images: [] }]);
  };

  const removeColor = () => {
    setActiveIdx(Math.max(0, idx - 1));
    onChange((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {colors.map((c, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActiveIdx(i)}
            className={cn(
              "flex h-10 items-center gap-2 rounded-lg border px-3 text-sm transition-colors",
              i === idx ? "border-primary bg-primary/5" : "border-border/50 text-muted-foreground hover:border-foreground/40"
            )}
          >
            <span className="h-4 w-4 rounded-full border border-border/50" style={swatchStyle(c.hex, c.hex2)} />
            {c.name?.trim() || t("admin.products.colors.defaultName", { n: i + 1 })}
          </button>
        ))}
        <button
          type="button"
          onClick={addColor}
          className="flex h-10 items-center gap-1.5 rounded-lg border border-dashed border-primary/50 px-3 text-sm font-medium text-primary transition-colors hover:bg-primary/5"
        >
          <Plus className="h-4 w-4" /> {t("admin.products.colors.add")}
        </button>
      </div>

      {color && (
        <ColorEditor
          key={idx}
          color={color}
          onUpdate={updateColor}
          onRemove={removeColor}
          onUploadingChange={onUploadingChange}
        />
      )}
    </div>
  );
}
