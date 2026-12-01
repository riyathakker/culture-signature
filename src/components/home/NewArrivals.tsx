"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { SectionTitle } from "@/components/common/SectionTitle";
import { RevealItem } from "@/components/common/Reveal";
import { ProductRowSkeleton } from "@/components/home/HomeSkeletons";

import { useProductStore } from "@/store/productStore";
import { useTranslation } from "@/context/TranslationContext";
import { ROUTES } from "@/constants/routes";
import { optimizeImage } from "@/lib/imageUrl";

const DISPLAY_LIMIT = 8;

export function NewArrivals() {
  const {
    fetchHomeSections,
    newArrivals,
    isLoading,
  } = useProductStore();

  const { t } = useTranslation();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchHomeSections();
  }, [fetchHomeSections]);

  if (!isLoading && (!newArrivals || newArrivals.length === 0)) {
    return null;
  }

  const products = newArrivals.slice(0, DISPLAY_LIMIT);

  const scrollByCard = (direction: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const amount = (card?.offsetWidth ?? 220) + 24;
    el.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  return (
    <section className="py-8 pwa-section border-t border-border/50 bg-background">
      <Container>
        <SectionTitle
          title={t("home.newArrivals.title")}
          align="center"
          middleLine
          percentage={90}
        />

        {isLoading ? (
          <ProductRowSkeleton width={220} count={6} />
        ) : (
          <>
            <div className="flex items-center gap-2 md:gap-4 lg:gap-6">
              <button
                type="button"
                onClick={() => scrollByCard(-1)}
                aria-label={t("common.previous")}
                className="hidden md:flex shrink-0 items-center justify-center w-10 h-10 rounded-full bg-background/90 backdrop-blur-sm border border-border/50 shadow-md hover:bg-primary hover:text-primary-foreground transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div
                ref={scrollRef}
                className="flex-1 min-w-0 flex gap-6 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory px-1"
              >
                {products.map((product, i) => {
                  const finalPrice = product.price - (product.discount || 0);
                  return (
                    <RevealItem key={product.id} index={i} className="flex-shrink-0">
                      <Link
                        href={`/product/${product.id}`}
                        data-card
                        className="group flex flex-col items-center w-[42vw] max-w-[220px] md:w-[220px] snap-start"
                      >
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
                        <h3 className="mt-3 font-heading text-sm md:text-base text-center text-foreground">
                          {product.name}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          ₹{finalPrice.toLocaleString()}
                        </p>
                      </Link>
                    </RevealItem>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => scrollByCard(1)}
                aria-label={t("common.next")}
                className="hidden md:flex shrink-0 items-center justify-center w-10 h-10 rounded-full bg-background/90 backdrop-blur-sm border border-border/50 shadow-md hover:bg-primary hover:text-primary-foreground transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex justify-center mt-3 lg:mt-5">
              <Link
                href={ROUTES.NEW_ARRIVALS}
                className="btn-luxury-outline"
              >
                {t("home.newArrivals.viewMore")}
              </Link>
            </div>
          </>
        )}
      </Container>
    </section>
  );
}