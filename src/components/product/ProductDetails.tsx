"use client";

import { ClipboardList } from "lucide-react";
import { PRODUCT_DETAIL_FIELDS } from "@/constants/constants";
import { useTranslation } from "@/context/TranslationContext";
import type { ProductDetailFields } from "@/types";
import { ProductAccordionItem } from "./ProductAccordionItem";

export function ProductDetails({ product }: { product: ProductDetailFields }) {
  const { t } = useTranslation();
  const specs = PRODUCT_DETAIL_FIELDS.filter((field) => product[field]?.trim());

  if (specs.length === 0) return null;

  return (
    <ProductAccordionItem value="details" title={t("shop.product.details.info.title")} icon={ClipboardList}>
      <dl className="space-y-2 text-base leading-relaxed">
        {specs.map((field) => (
          <div key={field} className="flex gap-4">
            <dt className="w-24 shrink-0 text-foreground">{t(`shop.product.details.info.${field}`)}</dt>
            <dd className="min-w-0 whitespace-pre-line break-words text-muted-foreground">{product[field]}</dd>
          </div>
        ))}
      </dl>
    </ProductAccordionItem>
  );
}
