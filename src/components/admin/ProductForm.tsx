"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ProductFormSkeleton } from "@/components/admin/AdminSkeletons";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { ProductColors } from "@/components/admin/ProductColors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  MAX_DISCOUNT_PERCENT,
  MAX_PRODUCT_IMAGES,
  PRODUCT_DESCRIPTION_MAX_LENGTH,
  PRODUCT_DETAIL_FIELDS,
  PRODUCT_DETAIL_MAX_LENGTH,
  PRODUCT_NAME_MAX_LENGTH,
} from "@/constants/constants";
import { ROUTES } from "@/constants/routes";
import { useTranslation } from "@/context/TranslationContext";
import { useCategoryStore } from "@/store/categoryStore";
import { useProductStore } from "@/store/productStore";
import type { ColorVariant } from "@/types";

const DRAFT_KEY = "product_draft";

const EMPTY_FORM = {
  title: "",
  description: "",
  finalPrice: "",
  discountPercent: "",
  stock: "1",
  categoryId: "",
  images: [] as string[],
  isFeatured: false,
  isLimitedDrop: false,
  colors: [] as ColorVariant[],
  material: "",
  size: "",
  weight: "",
  care: "",
};

type FormData = typeof EMPTY_FORM;

const CARD_CLASS = "rounded-xl border border-border/50 bg-background p-5 md:p-6";
const FIELD_CLASS = "h-12 border-border/60 text-base";

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm font-medium">{label}</Label>
      {children}
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function ProductForm({ productId }: { productId?: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const isEdit = !!productId;
  const { categories, fetchCategories } = useCategoryStore();
  const { fetchProductById, createProduct, updateProductById } = useProductStore();

  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isFetching, setIsFetching] = useState(isEdit);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);

  // Functional, so typing while photos upload is never overwritten.
  const update = (patch: Partial<FormData>) => setForm((prev) => ({ ...prev, ...patch }));

  const finalPrice = parseFloat(form.finalPrice) || 0;
  const discountPercent = Math.min(Math.max(parseFloat(form.discountPercent) || 0, 0), MAX_DISCOUNT_PERCENT);
  const originalPrice = finalPrice / (1 - discountPercent / 100);

  useEffect(() => {
    const load = async () => {
      try {
        await fetchCategories();
        if (!productId) {
          const saved = localStorage.getItem(DRAFT_KEY);
          if (saved) setForm({ ...EMPTY_FORM, ...JSON.parse(saved) });
          return;
        }
        const prod = await fetchProductById(productId);
        const discount = prod.discount || 0;
        setForm({
          title: prod.name || "",
          description: prod.description || "",
          finalPrice: String(prod.price - discount),
          discountPercent: discount > 0 ? ((discount / prod.price) * 100).toFixed(2) : "",
          stock: String(prod.stock ?? 1),
          categoryId: prod.categoryId || "",
          images: prod.images || [],
          isFeatured: prod.isFeatured || false,
          isLimitedDrop: prod.isLimitedDrop || false,
          colors: prod.colors || [],
          material: prod.material || "",
          size: prod.size || "",
          weight: prod.weight || "",
          care: prod.care || "",
        });
      } catch {
        toast.error(productId ? t("admin.products.form.loadProductError") : t("admin.products.form.loadCategoriesError"));
      } finally {
        setIsFetching(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  // Keeps an unfinished new product if the page is refreshed.
  useEffect(() => {
    if (!isEdit && form !== EMPTY_FORM) localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
  }, [form, isEdit]);

  const save = async (addAnother: boolean) => {
    const images = form.images.length > 0 ? form.images : form.colors[0]?.images ?? [];
    if (!isEdit && images.length === 0) {
      toast.error(t("admin.products.form.photoRequired"));
      return;
    }
    if (!form.categoryId) {
      toast.error(t("admin.products.form.categoryRequired"));
      return;
    }
    if (finalPrice <= 0) {
      toast.error(t("admin.products.form.priceRequired"));
      return;
    }

    setIsSaving(true);
    try {
      const { finalPrice: _finalPrice, discountPercent: _discountPercent, ...rest } = form;
      const payload = {
        ...rest,
        price: originalPrice.toFixed(2),
        discount: (originalPrice - finalPrice).toFixed(2),
        images,
      };
      if (productId) {
        await updateProductById(productId, payload);
      } else {
        await createProduct(payload);
        localStorage.removeItem(DRAFT_KEY);
      }
      toast.success(isEdit ? t("admin.products.form.updateSuccess") : t("admin.products.form.createSuccess"));
      if (addAnother) {
        setForm({ ...EMPTY_FORM, categoryId: form.categoryId });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        router.push(ROUTES.ADMIN.PRODUCTS);
      }
    } catch (error) {
      toast.error(
        (error instanceof Error && error.message) ||
          (isEdit ? t("admin.products.form.updateError") : t("admin.products.form.createError"))
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isFetching) return <ProductFormSkeleton />;

  const isBusy = isSaving || isUploading;
  const highlights = [
    { field: "isFeatured" as const, label: t("admin.products.form.featured"), hint: t("admin.products.form.featuredHint") },
    { field: "isLimitedDrop" as const, label: t("admin.products.form.limitedDrop"), hint: t("admin.products.form.limitedDropHint") },
  ];

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full" aria-label={t("common.back")}>
        <ArrowLeft className="h-5 w-5" />
      </Button>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          save(false);
        }}
        className="grid items-start gap-5 lg:grid-cols-2 lg:grid-rows-[auto_1fr]"
      >
        <section className={`${CARD_CLASS} space-y-4`}>
          <h2 className="font-heading text-xl">{t("admin.products.form.photos")}</h2>
          <ImageUpload
            value={form.images}
            onChange={(images) => update({ images })}
            onUploadingChange={setIsUploading}
            maxFiles={MAX_PRODUCT_IMAGES}
            aspect={3 / 4}
          />
        </section>

        <section className={`${CARD_CLASS} space-y-4 lg:col-start-2 lg:row-span-2 lg:row-start-1`}>
          <Field id="product-name" label={t("admin.products.form.name")}>
            <Input
              id="product-name"
              placeholder={t("admin.products.form.namePlaceholder")}
              className={FIELD_CLASS}
              value={form.title}
              onChange={(e) => update({ title: e.target.value })}
              maxLength={PRODUCT_NAME_MAX_LENGTH}
              required
            />
          </Field>
          <Field id="product-category" label={t("common.category")}>
            <Select value={form.categoryId} onValueChange={(val) => update({ categoryId: val || "" })}>
              <SelectTrigger id="product-category" className="h-12! w-full border-border/60 text-base">
                <SelectValue placeholder={t("admin.products.form.selectCategory")}>
                  {categories.find((c) => c.id === form.categoryId)?.name ?? t("admin.products.form.selectCategory")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field id="product-price" label={t("admin.products.form.finalPrice")}>
              <Input
                id="product-price"
                type="number"
                inputMode="decimal"
                step="any"
                min={0}
                placeholder="0"
                className={FIELD_CLASS}
                value={form.finalPrice}
                onChange={(e) => update({ finalPrice: e.target.value })}
                required
              />
            </Field>
            <Field id="product-discount" label={t("admin.products.form.discountPercent")}>
              <Input
                id="product-discount"
                type="number"
                inputMode="decimal"
                step="any"
                min={0}
                max={MAX_DISCOUNT_PERCENT}
                placeholder="0"
                className={FIELD_CLASS}
                value={form.discountPercent}
                onChange={(e) => update({ discountPercent: e.target.value })}
              />
            </Field>
          </div>
          <Field id="product-stock" label={t("admin.products.form.stockCount")}>
            <Input
              id="product-stock"
              type="number"
              inputMode="numeric"
              min={0}
              className={FIELD_CLASS}
              value={form.stock}
              onChange={(e) => update({ stock: e.target.value })}
              required
            />
          </Field>
          <Field
            id="product-description"
            label={t("admin.products.form.description")}
            hint={`${form.description.length}/${PRODUCT_DESCRIPTION_MAX_LENGTH}`}
          >
            <Textarea
              id="product-description"
              placeholder={t("admin.products.form.descriptionPlaceholder")}
              className="min-h-28 resize-none border-border/60 text-base"
              value={form.description}
              onChange={(e) => update({ description: e.target.value })}
              maxLength={PRODUCT_DESCRIPTION_MAX_LENGTH}
            />
          </Field>
        </section>

        <section className={CARD_CLASS}>
          <div className="grid gap-4 sm:grid-cols-2">
            {PRODUCT_DETAIL_FIELDS.map((field) => (
              <Field key={field} id={`product-${field}`} label={t(`shop.product.details.info.${field}`)}>
                <Input
                  id={`product-${field}`}
                  placeholder={t(`admin.products.form.detailPlaceholders.${field}`)}
                  className={FIELD_CLASS}
                  value={form[field]}
                  onChange={(e) => update({ [field]: e.target.value })}
                  maxLength={PRODUCT_DETAIL_MAX_LENGTH}
                />
              </Field>
            ))}
          </div>
          <div className="mt-5 space-y-2 border-t border-border/50 pt-4">
            <h3 className="text-base font-medium">{t("admin.products.colors.title")}</h3>
            <ProductColors
              colors={form.colors}
              onChange={(change) => setForm((prev) => ({ ...prev, colors: change(prev.colors) }))}
              onUploadingChange={setIsUploading}
            />
          </div>
          <div className="mt-5 space-y-4 border-t border-border/50 pt-4">
            {highlights.map(({ field, label, hint }) => (
              <label key={field} className="flex cursor-pointer items-center justify-between gap-4">
                <span>
                  <span className="block text-sm font-medium">{label}</span>
                  <span className="text-sm text-muted-foreground">{hint}</span>
                </span>
                <Switch checked={form[field]} onCheckedChange={(checked) => update({ [field]: checked })} />
              </label>
            ))}
          </div>
        </section>

        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-2">
          <Button type="submit" disabled={isBusy} className="h-14 text-base">
            {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
            {isUploading
              ? t("common.uploadingImages")
              : isSaving
                ? t("common.saving")
                : isEdit
                  ? t("common.saveChanges")
                  : t("admin.products.form.publish")}
          </Button>
          {isEdit ? (
            <Button type="button" variant="outline" onClick={() => router.back()} className="h-14 text-base">
              {t("common.cancel")}
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              onClick={(e) => {
                if (e.currentTarget.form?.reportValidity()) save(true);
              }}
              className="h-14 text-base"
            >
              {t("admin.products.form.publishAndAdd")}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
