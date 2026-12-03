"use client";

import { useEffect } from "react";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/Container";
import { ProductCard } from "@/components/common/ProductCard";
import { RevealItem } from "@/components/common/Reveal";
import { ProductRowSkeleton } from "@/components/home/HomeSkeletons";

import { useProductStore } from "@/store/productStore";
import { useTranslation } from "@/context/TranslationContext";
import { ROUTES } from "@/constants/routes";

const DISPLAY_LIMIT = 8;

export function FeaturedProducts() {
  const {
    fetchHomeSections,
    featuredProducts,
    isLoading,
  } = useProductStore();
  const { t } = useTranslation();

  useEffect(() => {
    fetchHomeSections();
  }, [fetchHomeSections]);

  if (!isLoading && (!featuredProducts || featuredProducts.length === 0)) {
    return null;
  }

  return (
    <section className="py-8 pwa-section bg-white">
      <Container>
        <div className="section-card bg-primary text-primary-foreground">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="space-y-1">
              <span className="block text-xs font-bold uppercase tracking-[0.2em] text-primary-foreground/70 italic">
                {t("home.featured.subtitle")}
              </span>
              <h2 className="font-heading tracking-tight text-primary-foreground text-2xl md:text-3xl">
                {t("home.featured.title")}
              </h2>
            </div>

            <Link href={ROUTES.COLLECTIONS}>
              <Button className="h-auto rounded-full bg-primary-foreground px-5 py-2.5 text-xs font-bold uppercase tracking-[0.2em] text-primary hover:bg-primary-foreground/90">
                {t("home.featured.shopAll")}
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <ProductRowSkeleton width={220} count={6} />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 pwa-grid-to-scroll">
              {featuredProducts
                .slice(0, DISPLAY_LIMIT)
                .map((product, i) => (
                  <RevealItem key={product.id} index={i}>
                    <ProductCard product={product} hideActions />
                  </RevealItem>
                ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
