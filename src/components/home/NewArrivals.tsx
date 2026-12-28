"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { QuickAddButton } from "@/components/common/QuickAddButton";
import { SectionTitle } from "@/components/common/SectionTitle";
import { ProductRowSkeleton } from "@/components/home/HomeSkeletons";

import { useProductStore } from "@/store/productStore";
import { useTranslation } from "@/context/TranslationContext";
import { ROUTES } from "@/constants/routes";
import { optimizeImage } from "@/lib/imageUrl";
import type { Product } from "@/types";

export function NewArrivals({ initialProducts }: { initialProducts?: Product[] }) {
  const { fetchHomeSections, newArrivals, isLoading: storeLoading } = useProductStore();

  const { t } = useTranslation();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Server-provided products render immediately; the store is only a fallback.
  const products = initialProducts ?? newArrivals ?? [];
  const isLoading = !initialProducts && storeLoading;

  useEffect(() => {
    if (!initialProducts) fetchHomeSections();
  }, [initialProducts, fetchHomeSections]);

  if (!isLoading && products.length === 0) {
    return null;
  }

  const scrollByCard = (direction: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const amount = (card?.offsetWidth ?? 220) + 24;
    el.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  return (
    <section className="py-6 md:py-8 pwa-section bg-background rounded-t-[2.5rem] overflow-hidden">
      <Container>
        <div className="flex items-center justify-between gap-4 mb-2">
          <SectionTitle
            subtitle={t("home.newArrivals.subtitle")}
            title={t("nav.links.newArrivals")}
            align="left"
            showUnderline={false}
          />

          <div className="flex items-center gap-3">
            <Link
              href={ROUTES.NEW_ARRIVALS}
              className="inline-flex items-center gap-2 text-primary font-bold uppercase tracking-[0.2em] text-xs transition-all hover:gap-3"
            >
              {t("common.viewAll")}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <div className="hidden md:flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByCard(-1)}
                aria-label={t("common.previous")}
                className="flex shrink-0 items-center justify-center w-10 h-10 rounded-full bg-background/90 backdrop-blur-sm border border-border/50 shadow-md hover:bg-primary hover:text-primary-foreground transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollByCard(1)}
                aria-label={t("common.next")}
                className="flex shrink-0 items-center justify-center w-10 h-10 rounded-full bg-background/90 backdrop-blur-sm border border-border/50 shadow-md hover:bg-primary hover:text-primary-foreground transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <ProductRowSkeleton width={220} count={6} />
        ) : (
          <div
            ref={scrollRef}
            className="flex-1 min-w-0 flex gap-4 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory px-1"
          >
            {products.map((product) => {
              const finalPrice = product.price - (product.discount || 0);
              return (
                <div
                  key={product.id}
                  data-card
                  className="flex shrink-0 flex-col w-[42vw] max-w-[220px] md:w-[220px] snap-start"
                >
                  <Link href={`/product/${product.id}`} className="group block">
                    <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden bg-secondary/30">
                      {product.images?.[0] ? (
                        <Image
                          src={optimizeImage(product.images[0], 440)}
                          alt={product.name}
                          fill
                          sizes="(max-width: 768px) 42vw, 220px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full bg-muted" />
                      )}
                    </div>
                    <h3 className="mt-2 font-heading text-sm md:text-base truncate text-foreground">
                      {product.name}
                    </h3>
                  </Link>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-muted-foreground">₹{finalPrice.toLocaleString("en-IN")}</p>
                    <QuickAddButton product={product} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}
