"use client";

import { PRODUCT_DETAIL_FIELDS } from "@/constants/constants";
import { useTranslation } from "@/context/TranslationContext";
import type { ProductDetailFields } from "@/types";

export function ProductDetails({ product }: { product: ProductDetailFields }) {
  const { t } = useTranslation();
  const specs = PRODUCT_DETAIL_FIELDS.filter((field) => product[field]?.trim());

  if (specs.length === 0) return null;

  return (
    <section className="space-y-3">
      <h2 className="font-heading text-lg">{t("shop.product.details.info.title")}</h2>
      <dl className="space-y-2 text-base leading-relaxed">
        {specs.map((field) => (
          <div key={field} className="flex gap-4">
            <dt className="w-24 shrink-0 text-foreground">{t(`shop.product.details.info.${field}`)}</dt>
            <dd className="min-w-0 whitespace-pre-line break-words text-muted-foreground">{product[field]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
