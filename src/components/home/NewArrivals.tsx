"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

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
  const { fetchHomeSections, newArrivals, isLoading } = useProductStore();

  const { t } = useTranslation();
  const scrollRef = useRef<HTMLDivElement>(null);

  const products = (newArrivals ?? []).slice(0, DISPLAY_LIMIT);
  const canLoop = products.length > 1;

  useEffect(() => {
    fetchHomeSections();
  }, [fetchHomeSections]);

  // Start the scroll position on the first real card (index 1), past the
  // leading clone of the last product used for the wrap-around illusion.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !canLoop) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const amount = (card?.offsetWidth ?? 220) + 24;
    el.scrollTo({ left: amount, behavior: "instant" });
  }, [canLoop, products.length]);

  // Once a smooth scroll lands on a clone at either edge, snap (no animation)
  // back to the matching real card so the loop feels seamless.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !canLoop) return;

    const handleScrollEnd = () => {
      const card = el.querySelector<HTMLElement>("[data-card]");
      const amount = (card?.offsetWidth ?? 220) + 24;
      const maxScroll = el.scrollWidth - el.clientWidth;

      if (el.scrollLeft <= 1) {
        el.scrollTo({ left: maxScroll - amount, behavior: "instant" });
      } else if (el.scrollLeft >= maxScroll - 1) {
        el.scrollTo({ left: amount, behavior: "instant" });
      }
    };

    el.addEventListener("scrollend", handleScrollEnd);
    return () => el.removeEventListener("scrollend", handleScrollEnd);
  }, [canLoop, products.length]);

  if (!isLoading && (!newArrivals || newArrivals.length === 0)) {
    return null;
  }

  const loopedProducts = canLoop
    ? [products[products.length - 1], ...products, products[0]]
    : products;

  const scrollByCard = (direction: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const amount = (card?.offsetWidth ?? 220) + 24;
    el.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  return (
    <section className="py-8 pwa-section bg-white">
      <Container>
        <div className="section-card bg-background">
          <div className="flex items-center justify-between gap-4 mb-2">
            <SectionTitle
              subtitle="Just In"
              title={t("home.newArrivals.title")}
              align="left"
              className="mb-0"
              showUnderline={false}
            />

            <div className="flex items-center gap-3">
              <Link
                href={ROUTES.NEW_ARRIVALS}
                className="inline-flex items-center gap-2 text-primary font-bold uppercase tracking-[0.2em] text-xs transition-all hover:gap-3"
              >
                {t("home.newArrivals.viewMore")}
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
              className="flex-1 min-w-0 flex gap-6 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory px-1"
            >
              {loopedProducts.map((product, i) => {
                const finalPrice = product.price - (product.discount || 0);
                const isClone =
                  canLoop && (i === 0 || i === loopedProducts.length - 1);
                const revealIndex = isClone ? 0 : canLoop ? i - 1 : i;
                return (
                  <RevealItem
                    key={`${product.id}-${i}`}
                    index={revealIndex}
                    className="flex-shrink-0"
                  >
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
          )}
        </div>
      </Container>
    </section>
  );
}
