"use client";

import { useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { QuickAddButton } from "@/components/common/QuickAddButton";
import { BAG_SUGGESTIONS_COUNT } from "@/constants/constants";
import { useTranslation } from "@/context/TranslationContext";
import { optimizeImage } from "@/lib/imageUrl";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useProductStore } from "@/store/productStore";

export function BagSuggestions({ gridClassName }: { gridClassName?: string }) {
  const { t } = useTranslation();
  const { items } = useCartStore();
  const { fetchHomeSections, newArrivals, featuredProducts } = useProductStore();

  useEffect(() => {
    fetchHomeSections();
  }, [fetchHomeSections]);

  const suggestions = useMemo(() => {
    const inBag = new Set(items.map((i) => i.id));
    const bagCategories = new Set(
      [...newArrivals, ...featuredProducts].filter((p) => inBag.has(p.id)).map((p) => p.categoryId)
    );
    const pool = new Map([...featuredProducts, ...newArrivals].map((p) => [p.id, p]));
    return [...pool.values()]
      .filter((p) => !inBag.has(p.id) && p.stock > 0)
      .sort((a, b) => Number(bagCategories.has(b.categoryId)) - Number(bagCategories.has(a.categoryId)))
      .slice(0, BAG_SUGGESTIONS_COUNT);
  }, [items, newArrivals, featuredProducts]);

  if (suggestions.length === 0) return null;

  return (
    <section className="space-y-4 pt-2">
      <h3 className="font-heading text-xl">{t("cart.page.suggestions.title")}</h3>
      <div className={cn("flex gap-3 overflow-x-auto no-scrollbar snap-x md:grid md:grid-cols-4 md:gap-4 md:overflow-visible", gridClassName)}>
        {suggestions.map((p) => (
          <div key={p.id} className="w-32 shrink-0 snap-start md:w-auto">
            <Link href={`/product/${p.id}`} className="block relative aspect-[4/5] overflow-hidden rounded-lg bg-secondary/40 md:rounded-xl">
              {p.images?.[0] && (
                <Image src={optimizeImage(p.images[0], 400)} alt={p.name} fill sizes="(min-width: 768px) 20vw, 45vw" className="object-cover" />
              )}
            </Link>
            <p className="mt-2 font-heading text-sm md:text-base truncate text-foreground">{p.name}</p>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">₹{(p.price - (p.discount || 0)).toLocaleString("en-IN")}</p>
              <QuickAddButton product={p} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
