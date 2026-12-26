"use client";

import { useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BAG_SUGGESTIONS_COUNT } from "@/constants/constants";
import { useTranslation } from "@/context/TranslationContext";
import { optimizeImage } from "@/lib/imageUrl";
import { useCartStore } from "@/store/cartStore";
import { useProductStore } from "@/store/productStore";

export function BagSuggestions() {
  const { t } = useTranslation();
  const { items, addItem } = useCartStore();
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

  const handleAdd = (p: (typeof suggestions)[number]) => {
    addItem({
      id: p.id,
      name: p.name,
      description: p.description || "",
      price: p.price - (p.discount || 0),
      quantity: 1,
      image: p.images?.[0] || "",
      stock: p.stock,
      color: "",
      colorHex: "",
    });
    toast.success(t("cart.page.suggestions.added", { name: p.name }));
  };

  return (
    <section className="space-y-4 pt-2">
      <h3 className="font-heading text-xl">{t("cart.page.suggestions.title")}</h3>
      <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x md:grid md:grid-cols-4 md:gap-4 md:overflow-visible">
        {suggestions.map((p) => (
          <div key={p.id} className="w-32 shrink-0 snap-start space-y-1.5 md:w-auto md:space-y-2">
            <Link href={`/product/${p.id}`} className="block relative aspect-[4/5] overflow-hidden rounded-lg bg-secondary/40 md:rounded-xl">
              {p.images?.[0] && (
                <Image src={optimizeImage(p.images[0], 400)} alt={p.name} fill sizes="(min-width: 768px) 20vw, 45vw" className="object-cover" />
              )}
            </Link>
            <p className="text-xs md:text-sm truncate">{p.name}</p>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs md:text-sm font-bold">₹{(p.price - (p.discount || 0)).toLocaleString("en-IN")}</p>
              <Button variant="outline" size="sm" onClick={() => handleAdd(p)} className="h-6 px-2 text-[10px] md:h-7 md:px-2.5 md:text-[0.8rem] shrink-0 border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground">
                {t("cart.page.suggestions.add")}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
