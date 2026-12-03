"use client";

import { useEffect } from "react";

import Link from "next/link";
import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/Container";
import { ProductRowSkeleton } from "@/components/home/HomeSkeletons";

import { useProductStore } from "@/store/productStore";
import { useCartStore, CartItem } from "@/store/cartStore";
import { useTranslation } from "@/context/TranslationContext";
import { optimizeImage } from "@/lib/imageUrl";
import { convertINRToDiscountPercentage } from "@/utils/helper";
import type { Product } from "@/types";
import { toast } from "sonner";

const DISPLAY_LIMIT = 9;

// How many satellite cards are visible at each breakpoint, per side —
// progressively reveals more as the viewport (and available width) grows.
const SATELLITE_VISIBILITY = ["", "hidden xl:block", "hidden 2xl:block", "hidden 2xl:block"];

function MiniProductCard({ product, className }: { product: Product; className?: string }) {
  const { t } = useTranslation();
  const finalPrice = product.price - (product.discount || 0);
  const discountPercentage = convertINRToDiscountPercentage(product.price, product.discount);

  return (
    <div className={`w-[92px] sm:w-[140px] shrink-0 rounded-xl bg-background text-foreground p-2 sm:p-2.5 shadow-xl ${className ?? ""}`}>
      <Link href={`/product/${product.id}`} className="block">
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
      </Link>
      <div className="flex items-center justify-between gap-2">
        {discountPercentage ? <span className="text-[10px] font-bold uppercase tracking-wide text-primary whitespace-nowrap">
          {`${discountPercentage}% ${t("shop.product.off")}`}
        </span> : null}

        <Link
          href={`/product/${product.id}`}
          className="ml-auto inline-flex items-center justify-center rounded-full bg-foreground text-background text-[10px] font-bold px-3 py-1.5 whitespace-nowrap"
        >
          {t("shop.product.view")}
        </Link>
      </div>
    </div>
  );
}


export function FeaturedProducts() {
  const {
    fetchHomeSections,
    featuredProducts,
    isLoading,
  } = useProductStore();
  const { addItem } = useCartStore();
  const { t } = useTranslation();

  useEffect(() => {
    fetchHomeSections();
  }, [fetchHomeSections]);

  if (!isLoading && (!featuredProducts || featuredProducts.length === 0)) {
    return null;
  }

  const products = featuredProducts.slice(0, DISPLAY_LIMIT);
  const [hero, ...satellites] = products;
  const satelliteLeft: typeof satellites = [];
  const satelliteRight: typeof satellites = [];
  satellites.forEach((product, i) => (i % 2 === 0 ? satelliteLeft : satelliteRight).push(product));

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
    <section className="py-8 pwa-section bg-background">
      <Container>
        <div className="section-card bg-primary text-primary-foreground relative overflow-hidden">
          {/* Spans the full height of the card (behind the header and the card row below). */}
          {!isLoading && hero && (
            <div className="absolute left-1/2 top-5 bottom-0 -translate-x-1/2 w-[180px] sm:w-[220px] md:w-[260px] lg:w-[300px] xl:w-[340px] pointer-events-none z-0">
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
            </div>
          )}

          <div className="relative z-10 flex items-start justify-between gap-4 mb-6">
            <div className="space-y-1">
              <span className="block text-xs font-bold uppercase tracking-[0.2em] text-primary-foreground/70 italic">
                {t("home.featured.subtitle")}
              </span>
              <h2 className="font-heading tracking-tight text-primary-foreground text-2xl md:text-3xl">
                {t("home.featured.title")}
              </h2>
            </div>

            {!isLoading && hero && (
              <div className="text-right space-y-2 shrink-0">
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
            )}
          </div>

          {isLoading ? (
            <ProductRowSkeleton width={220} count={6} />
          ) : (
            <div className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-end gap-2 sm:gap-4 h-[260px] sm:h-[300px] md:h-[340px] lg:h-[380px]">
              <div className="flex items-end justify-end sm:justify-start gap-2 sm:gap-3 overflow-hidden">
                {satelliteLeft.map((product, i) => (
                  <MiniProductCard
                    key={product.id}
                    product={product}
                    className={SATELLITE_VISIBILITY[i] ?? "hidden 2xl:block"}
                  />
                ))}
              </div>

              {/* Spacer matching the hero's width so the side cards never sit under it. */}
              <div className="w-[180px] sm:w-[220px] md:w-[260px] lg:w-[300px] xl:w-[340px]" />

              <div className="flex items-end justify-start sm:justify-end gap-2 sm:gap-3 overflow-hidden">
                {satelliteRight.map((product, i) => (
                  <MiniProductCard
                    key={product.id}
                    product={product}
                    className={SATELLITE_VISIBILITY[i] ?? "hidden 2xl:block"}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
