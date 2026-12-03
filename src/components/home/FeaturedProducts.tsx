"use client";

import { useEffect } from "react";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/Container";
import { SectionTitle } from "@/components/common/SectionTitle";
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
    <section className="py-8 pwa-section border-t border-border/50 bg-accent/30">
      <Container>
        <SectionTitle
          title={t("home.featured.title")}
          subtitle={t("home.featured.subtitle")}
        />

        {isLoading ? (
          <ProductRowSkeleton width={220} count={6} />
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 pwa-grid-to-scroll">
              {featuredProducts
                .slice(0, DISPLAY_LIMIT)
                .map((product, i) => (
                  <RevealItem key={product.id} index={i}>
                    <ProductCard product={product} hideActions />
                  </RevealItem>
                ))}
            </div>
            <div className="flex justify-center mt-6">
              <Link href={ROUTES.COLLECTIONS}>
                <Button variant="luxuryOutline" className="h-auto px-8 py-3 text-sm uppercase tracking-[0.2em]">
                  {t("home.featured.viewCollection")}
                </Button>
              </Link>
            </div>
          </>
        )}
      </Container>
    </section>
  );
}
