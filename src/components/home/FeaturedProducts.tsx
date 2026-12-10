"use client";

import { useEffect, useRef, useState } from "react";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/layout/Container";

import { useProductStore } from "@/store/productStore";
import { useCartStore, CartItem } from "@/store/cartStore";
import { useTranslation } from "@/context/TranslationContext";
import { optimizeImage } from "@/lib/imageUrl";
import { convertINRToDiscountPercentage } from "@/utils/helper";
import type { Product } from "@/types";
import { toast } from "sonner";

const DISPLAY_LIMIT = 25;
// 2 satellites per side, per page.
const PAGE_SIZE = 4;

const DOUBLE_CLICK_WINDOW_MS = 280;

// Cards slide in from the direction of travel and the previous page's cards
// slide out the opposite way — same stagger on enter and exit so nothing pops.
const cardVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir >= 0 ? 24 : -24 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir >= 0 ? -24 : 24 }),
};

function MiniProductCard({
  product,
  className,
  onPromote,
}: {
  product: Product;
  className?: string;
  onPromote: (product: Product) => void;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finalPrice = product.price - (product.discount || 0);
  const discountPercentage = convertINRToDiscountPercentage(product.price, product.discount);

  useEffect(() => {
    return () => {
      if (clickTimer.current) clearTimeout(clickTimer.current);
    };
  }, []);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (clickTimer.current) {
      clearTimeout(clickTimer.current);
      clickTimer.current = null;
      router.push(`/product/${product.id}`);
      return;
    }
    clickTimer.current = setTimeout(() => {
      clickTimer.current = null;
      onPromote(product);
    }, DOUBLE_CLICK_WINDOW_MS);
  };

  return (
    <div className={`w-[92px] sm:w-[140px] shrink-0 overflow-hidden rounded-xl bg-background text-foreground p-2 sm:p-2.5 shadow-xl flex flex-col ${className ?? ""}`}>
      <a href={`/product/${product.id}`} onClick={handleClick} className="block cursor-pointer">
        <div className="relative aspect-square rounded-lg overflow-hidden bg-secondary/30 mb-2">
          {product.images?.[0] ? (
            <Image
              src={optimizeImage(product.images[0], 280)}
              alt={product.name}
              fill
              sizes="140px"
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full bg-muted" />
          )}
        </div>
        <p className="text-sm md:text-base font-bold">₹{finalPrice.toLocaleString()}</p>
        <p className="text-xs text-muted-foreground truncate mb-2">{product.name}</p>
      </a>
      <div className="mt-auto flex flex-col items-stretch gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
        {discountPercentage ? <span className="text-[10px] font-bold uppercase tracking-wide text-primary whitespace-nowrap text-center sm:text-left">
          {`${discountPercentage}% ${t("shop.product.off")}`}
        </span> : null}

        <Link
          href={`/product/${product.id}`}
          className="sm:ml-auto inline-flex items-center justify-center rounded-full bg-foreground text-background text-[10px] font-bold px-3 py-1.5 whitespace-nowrap"
        >
          {t("shop.product.view")}
        </Link>
      </div>
    </div>
  );
}

/** Matches MiniProductCard's dimensions so loading doesn't shift the layout. */
function MiniProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={`w-[92px] sm:w-[140px] shrink-0 overflow-hidden rounded-xl bg-background p-2 sm:p-2.5 shadow-xl ${className ?? ""}`}>
      <Skeleton className="aspect-square rounded-lg mb-2" />
      <Skeleton className="h-4 w-3/4 mb-1.5" />
      <Skeleton className="h-3 w-full mb-2" />
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-3 w-8" />
        <Skeleton className="h-6 w-10 rounded-full ml-auto" />
      </div>
    </div>
  );
}

/** The arched hero image, shared by the desktop (absolute) and mobile (in-flow) layouts. */
function HeroArch({ hero }: { hero: Product }) {
  return (
    <>
      <div className="absolute inset-x-0 top-3 bottom-0 rounded-t-full border border-primary-foreground/20 bg-primary" />
      <Link
        href={`/product/${hero.id}`}
        className="absolute inset-x-[5%] top-5 bottom-0 rounded-t-full overflow-hidden block bg-secondary/30 pointer-events-auto"
      >
        {hero.images?.[0] ? (
          <Image
            src={optimizeImage(hero.images[0], 760)}
            alt={hero.name}
            fill
            sizes="(max-width: 768px) 50vw, 340px"
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full bg-muted" />
        )}
      </Link>
    </>
  );
}

/** Matches the hero arch's position/size so loading doesn't shift the layout. */
function HeroArchSkeleton() {
  return (
    <div className="hidden sm:block absolute left-1/2 top-5 bottom-0 -translate-x-1/2 w-[180px] sm:w-[220px] md:w-[260px] lg:w-[300px] xl:w-[340px] z-0">
      <Skeleton className="absolute inset-x-0 top-3 bottom-0 rounded-t-full bg-primary-foreground/10" />
    </div>
  );
}

export function FeaturedProducts({ initialProducts }: { initialProducts?: Product[] }) {
  const {
    fetchHomeSections,
    featuredProducts: storeProducts,
    isLoading: storeLoading,
  } = useProductStore();
  // Server-provided products render immediately; the store is only a fallback.
  const featuredProducts = initialProducts ?? storeProducts;
  const isLoading = !initialProducts && storeLoading;
  const { addItem } = useCartStore();
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(0);

  useEffect(() => {
    if (!initialProducts) fetchHomeSections();
  }, [initialProducts, fetchHomeSections]);

  if (!isLoading && (!featuredProducts || featuredProducts.length === 0)) {
    return null;
  }

  const products = featuredProducts.slice(0, DISPLAY_LIMIT);
  const hero = products.find((p) => p.id === selectedId) ?? products[0];
  const satellites = products.filter((p) => p.id !== hero?.id);

  const totalPages = Math.max(1, Math.ceil(satellites.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = satellites.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);
  const satelliteLeft = pageItems.slice(0, 2);
  const satelliteRight = pageItems.slice(2, 4);

  const goToPage = (nextPage: number, dir: number) => {
    setDirection(dir);
    setPage(((nextPage % totalPages) + totalPages) % totalPages);
  };
  const goPrev = () => goToPage(safePage - 1, -1);
  const goNext = () => goToPage(safePage + 1, 1);

  const heroFinalPrice = hero ? hero.price - (hero.discount || 0) : 0;

  const handleAddHeroToCart = () => {
    if (!hero) return;
    if (hero.stock === 0) {
      toast.error(t("shop.product.unavailable"));
      return;
    }
    const item: CartItem = {
      id: hero.id,
      name: hero.name,
      price: heroFinalPrice,
      quantity: 1,
      image: hero.images?.[0] || "",
      stock: hero.stock,
      color: "",
      colorHex: "",
    };
    addItem(item);
  };

  return (
    <section className="relative pb-6 md:pb-8 pwa-section bg-background">
      {/* Melts this section's background into the one below instead of a hard cut. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 sm:h-24 bg-gradient-to-b from-transparent to-section-tint"
      />
      <Container>
        <div className="section-card bg-primary text-primary-foreground relative overflow-hidden">
          {isLoading ? (
            <HeroArchSkeleton />
          ) : (
            hero && (
              <div className="hidden sm:block absolute left-1/2 top-5 bottom-15 -translate-x-1/2 w-[220px] md:w-[260px] lg:w-[300px] xl:w-[340px] pointer-events-none z-0">
                <HeroArch hero={hero} />
              </div>
            )
          )}

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
            <div className="space-y-1">
              <span className="block text-xs font-bold uppercase tracking-[0.2em] text-primary-foreground/70 italic">
                {t("home.featured.subtitle")}
              </span>
              <h2 className="font-heading tracking-tight text-primary-foreground text-2xl md:text-3xl">
                {t("home.featured.title")}
              </h2>
            </div>

            {isLoading ? (
              <div className="text-left sm:text-right space-y-2 shrink-0">
                <Skeleton className="h-3 w-32 sm:ml-auto bg-primary-foreground/10" />
                <Skeleton className="h-6 w-24 sm:ml-auto bg-primary-foreground/10" />
                <Skeleton className="h-9 w-32 rounded-full sm:ml-auto bg-primary-foreground/10" />
              </div>
            ) : (
              hero && (
                <div className="text-left sm:text-right space-y-2 shrink-0">
                  <Link href={`/product/${hero.id}`} className="block">
                    <p className="text-xs text-primary-foreground/70 truncate max-w-[180px]">{hero.name}</p>
                    <p className="font-bold text-lg">
                      ₹{heroFinalPrice.toLocaleString()}
                      {(hero.discount || 0) > 0 && (
                        <span className="text-xs text-primary-foreground/60 line-through ml-2">
                          ₹{hero.price.toLocaleString()}
                        </span>
                      )}
                    </p>
                  </Link>
                  <Button
                    onClick={handleAddHeroToCart}
                    className="h-auto rounded-full bg-primary-foreground px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-primary hover:bg-primary-foreground/90 gap-2"
                  >
                    {t("shop.product.addToCart")}
                    <ShoppingBag className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )
            )}
          </div>

          {/* Mobile: arch in normal flow, then a swipeable strip of the other products. */}
          <div className="sm:hidden relative z-10">
            <div className="relative mx-auto h-[280px] w-[200px]">
              {isLoading ? (
                <Skeleton className="absolute inset-x-0 top-3 bottom-0 rounded-t-full bg-primary-foreground/10" />
              ) : (
                hero && <HeroArch hero={hero} />
              )}
            </div>
            <div className="-mx-1 mt-5 flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory px-1 pb-1">
              {isLoading
                ? [0, 1, 2].map((i) => <MiniProductCardSkeleton key={i} className="snap-start" />)
                : satellites.map((product) => (
                    <div key={product.id} className="snap-start shrink-0 flex">
                      <MiniProductCard product={product} onPromote={(p) => setSelectedId(p.id)} />
                    </div>
                  ))}
            </div>
          </div>

          {isLoading ? (
            <div className="hidden sm:block relative z-10 h-[260px] sm:h-[300px] md:h-[340px] lg:h-[380px]">
              <div className="absolute inset-x-0 bottom-8 sm:bottom-10 grid grid-cols-[1fr_auto_1fr] items-end gap-1 sm:gap-2">
                <div className="flex items-end justify-end gap-2 sm:gap-3 overflow-hidden mr-4 sm:mr-8 md:mr-12">
                  <MiniProductCardSkeleton />
                  <MiniProductCardSkeleton className="hidden xl:block" />
                </div>

                <div className="w-[180px] sm:w-[220px] md:w-[260px] lg:w-[300px] xl:w-[340px]" />

                <div className="flex items-end justify-start gap-2 sm:gap-3 overflow-hidden ml-4 sm:ml-8 md:ml-12">
                  <MiniProductCardSkeleton />
                  <MiniProductCardSkeleton className="hidden xl:block" />
                </div>
              </div>
            </div>
          ) : (
            <div className="hidden sm:block relative z-10 h-[260px] sm:h-[300px] md:h-[340px] lg:h-[380px]">
              <div className="absolute inset-x-0 bottom-8 sm:bottom-10 grid grid-cols-[1fr_auto_1fr] items-end gap-1 sm:gap-2">
                <div className="flex items-end justify-end gap-2 sm:gap-3 overflow-hidden mr-4 sm:mr-8 md:mr-12">
                  <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                    {satelliteLeft.map((product, i) => (
                      <motion.div
                        key={product.id}
                        className="shrink-0"
                        custom={direction}
                        variants={cardVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.3, delay: i * 0.06, ease: "easeInOut" }}
                      >
                        <MiniProductCard product={product} onPromote={(p) => setSelectedId(p.id)} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Spacer matching the hero's width so the side cards never sit under it. */}
                <div className="w-[180px] sm:w-[220px] md:w-[260px] lg:w-[300px] xl:w-[340px]" />

                <div className="flex items-end justify-start gap-2 sm:gap-3 overflow-hidden ml-4 sm:ml-8 md:ml-12">
                  <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                    {satelliteRight.map((product, i) => (
                      <motion.div
                        key={product.id}
                        className="shrink-0"
                        custom={direction}
                        variants={cardVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.3, delay: i * 0.06, ease: "easeInOut" }}
                      >
                        <MiniProductCard product={product} onPromote={(p) => setSelectedId(p.id)} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {totalPages > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label={t("common.previous")}
                      className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-9 h-9 rounded-full bg-background/90 text-foreground shadow-md hover:bg-background transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label={t("common.next")}
                      className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-9 h-9 rounded-full bg-background/90 text-foreground shadow-md hover:bg-background transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {!isLoading && totalPages > 1 && (
            <div className="hidden sm:flex absolute bottom-3 left-1/2 -translate-x-1/2 z-20 items-center gap-2">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goToPage(i, i > safePage ? 1 : -1)}
                  aria-label={`Go to page ${i + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    i === safePage ? "w-5 bg-primary-foreground" : "w-2 bg-primary-foreground/30"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
