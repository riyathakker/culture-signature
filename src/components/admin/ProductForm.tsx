"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { swatchStyle } from "@/lib/colorVariant";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { hexToColorName } from "@/lib/colorName";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

import { useProductStore } from "@/store/productStore";
import { useCategoryStore } from "@/store/categoryStore";
import { CommonLoader } from "../common/Loader";
import { ImageUpload } from "./ImageUpload";
import { ColorVariant } from "@/types";
import { cn } from "@/lib/utils";

import { useTranslation } from "@/context/TranslationContext";
interface ProductFormProps {
  productId?: string;
}

export function ProductForm({ productId }: ProductFormProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const isEdit = !!productId;
  const { categories, fetchCategories } = useCategoryStore();
  const { fetchProductById, createProduct, updateProductById } = useProductStore();

  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(isEdit);
  const [activeColorIdx, setActiveColorIdx] = useState(0);
  const [enableColors, setEnableColors] = useState(false);



  const [formData, setFormData] = useState({
    title: "",
    description: "",
    finalPrice: "",
    discountPercent: "0",
    stock: "1",
    categoryId: "",
    images: [] as string[],
    isFeatured: false,
    isLimitedDrop: false,
    colors: [] as ColorVariant[],
  });

  const MAX_DISCOUNT_PERCENT = 70;

  // Actual (pre-discount) price, derived from final price + discount %.
  const actualPrice = (() => {
    const finalPriceNum = parseFloat(formData.finalPrice) || 0;
    const discountPercentNum = Math.min(Math.max(parseFloat(formData.discountPercent) || 0, 0), MAX_DISCOUNT_PERCENT);
    if (discountPercentNum <= 0) return finalPriceNum;
    return finalPriceNum / (1 - discountPercentNum / 100);
  })();

  // Persist form to localStorage
  useEffect(() => {
    if (!isEdit && !isFetching) {
      const saved = localStorage.getItem("product_draft");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setFormData((prev) => ({ ...prev, ...parsed }));
        } catch (e) {
          console.error("Failed to load draft", e);
        }
      }
    }
  }, [isEdit, isFetching]);

  useEffect(() => {
    if (!isEdit && !isFetching) {
      localStorage.setItem("product_draft", JSON.stringify(formData));
    }
  }, [formData, isEdit, isFetching]);

  // Clear draft when navigating away without submitting
  useEffect(() => {
    if (!isEdit) {
      return () => {
        localStorage.removeItem("product_draft");
      };
    }
  }, [isEdit]);

  useEffect(() => {
    fetchInitialData();
  }, [productId]);

  const fetchInitialData = async () => {
    try {
      await fetchCategories();

      if (isEdit) {
        setIsFetching(true);
        const prod = await fetchProductById(productId!);

        const basePrice = prod.price || 0;
        const discountAmount = prod.discount || 0;
        const finalPrice = basePrice - discountAmount;
        const discountPercent = basePrice > 0 && discountAmount > 0
          ? (discountAmount / basePrice) * 100
          : 0;

        setFormData({
          title: prod.name || "",
          description: prod.description || "",
          finalPrice: finalPrice.toString(),
          discountPercent: discountPercent ? discountPercent.toFixed(2) : "0",
          stock: prod.stock?.toString() || "1",
          categoryId: prod.categoryId || "",
          images: prod.images || [],
          isFeatured: prod.isFeatured || false,
          isLimitedDrop: prod.isLimitedDrop || false,
          colors: (prod.colors as ColorVariant[]) || [],
        });
        setEnableColors((((prod.colors as ColorVariant[]) || []).length) > 0);
      }
    } catch {
      toast.error(isEdit ? t("admin.products.form.loadProductError") : t("admin.products.form.loadCategoriesError"));
    } finally {
      setIsFetching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const colors = enableColors ? formData.colors : [];
      const images =
        formData.images.length > 0
          ? formData.images
          : colors[0]?.images ?? [];
      const finalPriceNum = parseFloat(formData.finalPrice) || 0;
      const discountAmount = actualPrice - finalPriceNum;
      const { finalPrice, discountPercent, ...rest } = formData;
      const payload = {
        ...rest,
        price: actualPrice.toFixed(2),
        discount: discountAmount.toFixed(2),
        images,
        colors,
      };
      if (isEdit) {
        await updateProductById(productId!, payload);
      } else {
        await createProduct(payload);
      }

      toast.success(isEdit ? t("admin.products.form.updateSuccess") : t("admin.products.form.createSuccess"));
      if (!isEdit) localStorage.removeItem("product_draft");
      router.push("/admin/products");
    } catch (error: any) {
      toast.error(error.message || (isEdit ? t("admin.products.form.updateError") : t("admin.products.form.createError")));
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <CommonLoader />
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
          className="rounded-full"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-4xl font-heading tracking-tight">
            {isEdit ? t("admin.products.form.titleEdit") : t("admin.products.form.titleCreate")}
          </h1>
          {isEdit && <p className="muted-italic">{t("admin.products.form.subtitleEdit")}</p>}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-background border border-border/50 p-8 rounded-sm space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-spaced-bold">{t("admin.products.form.name")}</Label>
                <Input
                  placeholder={t("admin.products.form.namePlaceholder")}
                  className="h-12 border-border/50"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  maxLength={50}
                  required
                />
                <p className="text-[9px] text-muted-foreground uppercase tracking-widest text-right">
                  {formData.title.length}/50
                </p>
              </div>
              <div className="space-y-2">
                <Label className="text-spaced-bold">{t("common.description")}</Label>
                <Textarea
                  placeholder={t("admin.products.form.descriptionPlaceholder")}
                  className="min-h-[200px] border-border/50 resize-none"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  maxLength={255}
                />
                <p className="text-[9px] text-muted-foreground uppercase tracking-widest text-right">
                  {formData.description.length}/255
                </p>
              </div>
            </div>
          </div>

          <div className="bg-background border border-border/50 p-6 rounded-lg">
            <ImageUpload
              value={formData.images}
              onChange={(urls) => setFormData({ ...formData, images: urls })}
              maxFiles={4}
              compact
              aspect={3 / 4}
            />
          </div>

          {/* Color Variants */}
          <div className="bg-background border border-border/50 p-8 rounded-lg space-y-6">
            <div className="flex items-center justify-between border-b border-border/30 pb-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <Switch checked={enableColors} onCheckedChange={setEnableColors} />
                <span className="text-[10px] uppercase tracking-[0.2em] font-bold">{t("admin.products.colors.enable")}</span>
              </label>
              {enableColors && (
                <span className="text-[10px] text-muted-foreground">
                  {formData.colors.length} {formData.colors.length === 1 ? t("admin.products.colors.single") : t("admin.products.colors.plural")}
                </span>
              )}
            </div>

            {!enableColors ? (
              <p className="text-xs text-muted-foreground italic">{t("admin.products.colors.enableHint")}</p>
            ) : (
            <>
            {/* Tabs - one per color, plus an add button */}
            <div className="flex items-center gap-2 flex-wrap">
              {formData.colors.map((color, i) => {
                const isActive = i === Math.min(activeColorIdx, formData.colors.length - 1);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveColorIdx(i)}
                    className={cn(
                      "flex items-center gap-2 h-9 px-3 rounded-full border text-[11px] font-medium transition-all",
                      isActive
                        ? "border-primary bg-primary/5 text-foreground"
                        : "border-border/50 text-muted-foreground hover:border-foreground/40"
                    )}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-border/50"
                      style={swatchStyle(color.hex, color.hex2)}
                    />
                    {color.name?.trim() || t("admin.products.colors.defaultName", { n: i + 1 })}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setActiveColorIdx(formData.colors.length);
                  setFormData((prev) => ({
                    ...prev,
                    colors: [...prev.colors, { name: hexToColorName("#000000"), hex: "#000000", images: [] }],
                  }));
                }}
                className="flex items-center gap-1.5 h-9 px-3 rounded-full border border-dashed border-primary/50 text-[11px] uppercase tracking-widest font-bold text-primary hover:bg-primary/5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> {t("common.add")}
              </button>
            </div>

            {formData.colors.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">{t("admin.products.colors.empty")}</p>
            ) : (() => {
              const idx = Math.min(activeColorIdx, formData.colors.length - 1);
              const color = formData.colors[idx];
              const autoName = (hex: string, hex2?: string | null) =>
                hex2 ? `${hexToColorName(hex)} & ${hexToColorName(hex2)}` : hexToColorName(hex);
              const isAutoNamed = !color.name || color.name === autoName(color.hex, color.hex2);
              const updateColor = (patch: Partial<ColorVariant>) => {
                const updated = [...formData.colors];
                updated[idx] = { ...updated[idx], ...patch };
                setFormData((prev) => ({ ...prev, colors: updated }));
              };
              return (
                <div className="space-y-4 border border-border/30 rounded-lg p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        type="color"
                        value={color.hex}
                        onChange={(e) => {
                          const newHex = e.target.value;
                          // Auto-fill the name from the hex(es), unless a custom name was typed.
                          updateColor({
                            hex: newHex,
                            name: isAutoNamed ? autoName(newHex, color.hex2) : color.name,
                          });
                        }}
                        className="w-10 h-10 rounded cursor-pointer border border-border/50 p-0.5 bg-transparent"
                        title={t("admin.products.colors.pick")}
                      />
                      {color.hex2 ? (
                        <div className="relative">
                          <input
                            type="color"
                            value={color.hex2}
                            onChange={(e) => {
                              const newHex2 = e.target.value;
                              updateColor({
                                hex2: newHex2,
                                name: isAutoNamed ? autoName(color.hex, newHex2) : color.name,
                              });
                            }}
                            className="w-10 h-10 rounded cursor-pointer border border-border/50 p-0.5 bg-transparent"
                            title={t("admin.products.colors.second")}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateColor({
                                hex2: null,
                                name: isAutoNamed ? autoName(color.hex) : color.name,
                              })
                            }
                            className="absolute -top-1.5 -right-1.5 bg-background border border-border rounded-full p-0.5 text-muted-foreground hover:text-destructive"
                            title={t("admin.products.colors.removeSecond")}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            updateColor({
                              hex2: "#ffffff",
                              name: isAutoNamed ? autoName(color.hex, "#ffffff") : color.name,
                            })
                          }
                          className="w-10 h-10 rounded border border-dashed border-primary/50 text-primary hover:bg-primary/5 flex items-center justify-center"
                          title={t("admin.products.colors.addSecond")}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      )}
                      <Input
                        placeholder={t("admin.products.colors.namePlaceholder")}
                        value={color.name}
                        onChange={(e) => updateColor({ name: e.target.value })}
                        className="h-10 border-border/50 flex-1"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveColorIdx((cur) => Math.max(0, Math.min(cur, formData.colors.length - 2)));
                        setFormData((prev) => ({
                          ...prev,
                          colors: prev.colors.filter((_, i) => i !== idx),
                        }));
                      }}
                      className="text-muted-foreground hover:text-destructive transition-colors p-1"
                      title={t("admin.products.colors.remove")}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] uppercase tracking-widest text-muted-foreground">{t("admin.products.colors.images")}</Label>
                    <ImageUpload
                      value={color.images}
                      onChange={(urls) => updateColor({ images: urls })}
                      maxFiles={4}
                      compact
                      aspect={3 / 4}
                    />
                  </div>
                </div>
              );
            })()}
            </>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-background border border-border/50 p-8 rounded-sm space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-spaced-bold">{t("common.category")}</Label>
              </div>
              <Select
                value={formData.categoryId}
                onValueChange={(val) => setFormData({ ...formData, categoryId: val || "" })}
                required
              >
                <SelectTrigger className="h-12 w-full border-border/50 uppercase text-[10px] tracking-widest font-bold">
                  <SelectValue placeholder={t("admin.products.form.selectCategory")}>
                    {categories.find(c => c.id === formData.categoryId)?.name}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="space-y-2">
                <Label className="text-spaced-bold">{t("admin.products.form.finalPrice")}</Label>
                <Input
                  type="number"
                  placeholder="0.00"
                  className="h-12 border-border/50"
                  value={formData.finalPrice}
                  onChange={(e) => setFormData({ ...formData, finalPrice: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-spaced-bold">{t("admin.products.form.discountPercent")}</Label>
                <Input
                  type="number"
                  placeholder="0"
                  min={0}
                  max={MAX_DISCOUNT_PERCENT}
                  className="h-12 border-border/50"
                  value={formData.discountPercent}
                  onChange={(e) => {
                    const raw = e.target.value;
                    const num = parseFloat(raw);
                    const clamped = raw === "" ? "" : isNaN(num) ? raw : Math.min(Math.max(num, 0), MAX_DISCOUNT_PERCENT).toString();
                    setFormData({ ...formData, discountPercent: clamped });
                  }}
                />
                <p className="text-[9px] text-muted-foreground uppercase tracking-widest">Max {MAX_DISCOUNT_PERCENT}%</p>
              </div>

              {formData.finalPrice && (
                <div className="space-y-1 p-3 border border-border/50 rounded-sm bg-secondary/5">
                  <Label className="text-[9px] uppercase tracking-widest text-muted-foreground">{t("admin.products.form.actualPrice")}</Label>
                  <p className="text-sm font-semibold">₹{Math.round(actualPrice).toLocaleString()}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-spaced-bold">
                  {isEdit ? t("admin.products.form.stockCount") : t("admin.products.form.initialStock")}
                </Label>
                <Input
                  type="number"
                  placeholder="1"
                  className="h-12 border-border/50"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  required
                  min={0}
                />
              </div>

              <div className="flex items-center justify-between p-4 border border-border/50 rounded-sm bg-secondary/5">
                <div className="space-y-1">
                  <Label className="text-spaced-bold">{t("admin.products.form.featured")}</Label>
                  <p className="text-[9px] text-muted-foreground uppercase tracking-widest">{t("admin.products.form.featuredHint")}</p>
                </div>
                <Switch
                  checked={formData.isFeatured}
                  onCheckedChange={(checked) => setFormData({ ...formData, isFeatured: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 border border-border/50 rounded-sm bg-secondary/5">
                <div className="space-y-1">
                  <Label className="text-spaced-bold">{t("admin.products.form.limitedDrop")}</Label>
                  <p className="text-[9px] text-muted-foreground uppercase tracking-widest">{t("admin.products.form.limitedDropHint")}</p>
                </div>
                <Switch
                  checked={formData.isLimitedDrop}
                  onCheckedChange={(checked) => setFormData({ ...formData, isLimitedDrop: checked })}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex flex-col gap-3">
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-14 uppercase tracking-[0.3em] text-[10px] font-bold shadow-xl shadow-primary/20"
            >
              {isLoading ? (isEdit ? t("common.saving") : t("admin.products.form.preserving")) : (isEdit ? t("admin.products.form.update") : t("admin.products.form.publish"))}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="w-full h-14 uppercase tracking-[0.3em] text-[10px] font-bold border-border/50"
            >
              {isEdit ? t("admin.products.form.discardChanges") : t("admin.products.form.discardDraft")}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
