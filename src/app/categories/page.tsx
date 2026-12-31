"use client";

import { HomePageContainer } from "@/components/common/HomePageContainer";
import { CategoryGridSkeleton } from "@/components/shop/ProductSkeleton";
import { useSettled } from "@/hooks/useSettled";
import { useCategoryStore } from "@/store/categoryStore";
import Link from "next/link";
import { useEffect } from "react";

import { useTranslation } from "@/context/TranslationContext";
import { optimizeImage } from "@/lib/imageUrl";

export default function CollectionsPage() {
  const { categories, isLoading, fetchCategories } = useCategoryStore();
  const settled = useSettled(isLoading);
  const { t } = useTranslation();
  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <HomePageContainer
      label={[{ label: t("common.categories") }]}
    >
      {!settled && categories.length === 0 ? (
        <CategoryGridSkeleton />
      ) : categories.length === 0 ? (
        <div className="py-20 text-center">
          <p className="muted-italic text-lg">{t("collections.empty")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6 lg:gap-5">
          {categories.filter((cat) => (cat?._count?.products ?? 0) > 0).map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.id}`}
              className="group block"
            >
              <div className="aspect-[4/5] bg-secondary/30 relative overflow-hidden mb-3 rounded-lg">
                {category.image ? (
                  <img
                    src={optimizeImage(category.image, 480)}
                    alt={category.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-all duration-700"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-4xl font-heading uppercase text-foreground/20 group-hover:text-foreground/10 transition-colors select-none">
                      {category.name ? category.name[0] : "?"}
                    </span>
                  </div>
                )
                }
                <div className="absolute inset-0 bg-luxury-gradient opacity-10 group-hover:opacity-20 transition-opacity" />
                <div className="absolute inset-x-3 bottom-3 translate-y-2 rounded-lg bg-background/95 px-2 py-2.5 text-center text-sm font-medium text-primary opacity-0 shadow-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  {t("shop.product.viewCategory", { name: category.name })}
                </div>
              </div>
              <h3 className="font-heading text-base md:text-lg leading-snug group-hover:text-primary transition-colors">{category.name}</h3>
              <p className="text-sm text-muted-foreground">{category._count?.products || 0} {t("common.items")}</p>
            </Link>
          ))}
        </div>
      )}
    </HomePageContainer>
  );
}
