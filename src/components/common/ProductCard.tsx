"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { Heart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore, CartItem } from "@/store/cartStore";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { useWishlistStore } from "@/store/wishlistStore";
import { QuantitySelector } from "./QuantitySelector";
import { QuickAddButton } from "./QuickAddButton";
import { convertINRToDiscountPercentage } from "@/utils/helper";
import { useSession } from "next-auth/react";
import { useTranslation } from "@/context/TranslationContext";
import { Product } from "@/types";
import { optimizeImage } from "@/lib/imageUrl";

interface ProductCardProps {
  product: Product;
  variant?: "default" | "wishlist";
  /** Shows an Add button beside the price instead of the hover actions. */
  quickAdd?: boolean;
  /** Card sits on a dark (e.g. primary-colored) background - swap text colors that would otherwise vanish. */
  onDark?: boolean;
}

export function ProductCard({ product, variant = "default", quickAdd = false, onDark = false }: ProductCardProps) {
  const pathname = usePathname();
  const from = pathname.startsWith("/collections")
    ? "collections"
    : pathname.startsWith("/categories")
    ? "categories"
    : pathname.startsWith("/new-arrivals")
    ? "new-arrivals"
    : null;

  const [isMobile, setIsMobile] = useState(false);
  const displayImage = product.images?.[0];

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const { data: session } = useSession();
  const isAdmin = session?.user && (session.user as any).role === "ADMIN";
  const { items, addItem, updateQuantity, removeItem } = useCartStore();
  const { t } = useTranslation();

  const effBasePrice = product.price;
  const effStock = product.stock;

  // Card add-to-cart uses the base line (no color); colors are picked on the detail page.
  const activeColorName = "";
  const cartItem = items.find((i) => i.id === product.id && !i.color);
  const isOutOfStock = effStock === 0;

  const handleAddToCart = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    if (isOutOfStock) {
      toast.error(t("shop.product.unavailable"));
      return;
    }
    const item: CartItem = {
      id: product.id,
      name: product.name,
      description: product.description || "",
      price: effBasePrice - (product.discount || 0),
      quantity: 1,
      image: displayImage || "",
      stock: effStock,
      color: "",
      colorHex: "",
    };
    addItem(item);
  };

  const { addItem: addToWishlist, removeItem: removeFromWishlist, items: wishlistItems } = useWishlistStore();
  const isWishlisted = wishlistItems.some((i) => i.id === product.id);

  const toggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (isWishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const discountPercentage = convertINRToDiscountPercentage(product.price, product.discount);
  const productHref = `/product/${product.id}${from ? `?from=${from}` : ""}`;

  return (
    <>
      <div className={cn("group relative bg-transparent rounded-lg", isOutOfStock && "grayscale-[0.5]")}>

        {/* --- IMAGE AREA --- */}
        <div className="aspect-[3/4] overflow-hidden bg-secondary/30 relative rounded-lg">

          {/* Out of stock overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-background/20 backdrop-blur-[2px] z-20 flex items-center justify-center">
              <div className="bg-background/90 text-foreground px-6 py-3 text-[10px] uppercase tracking-[0.4em] font-bold border border-border shadow-2xl text-center whitespace-nowrap">
                {t("common.outOfStock")}
              </div>
            </div>
          )}

          {/* Discount badge */}
          <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
            {discountPercentage && !isOutOfStock && (
              <span className="text-spaced-bold bg-success/90 text-white px-2 py-1">
                {discountPercentage}% {t("shop.product.off")}
              </span>
            )}
          </div>

          {variant === "wishlist" && (
            <button
              type="button"
              onClick={toggleWishlist}
              aria-label={isWishlisted ? t("shop.product.details.removeFromWishlist") : t("shop.product.details.addToWishlist")}
              className="absolute top-3 right-3 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-background hover:text-primary"
            >
              <Heart className={cn("h-4 w-4 transition-all", isWishlisted ? "fill-primary text-primary scale-110" : "text-foreground")} />
            </button>
          )}

          {!isOutOfStock && !isMobile && !quickAdd && (
            <div className="absolute bottom-4 left-0 w-full px-4 translate-y-4 opacity-0 pointer-events-none group-hover:translate-y-0 group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-500 z-20 flex gap-2">
              {!isAdmin && (
                cartItem ? (
                  <div className="flex-1" onClick={(e) => { e.stopPropagation(); e.preventDefault(); }}>
                    <QuantitySelector
                      quantity={cartItem.quantity}
                      min={1}
                      max={effStock}
                      onUpdate={(qty) => qty === 0 ? removeItem(product.id, activeColorName) : updateQuantity(product.id, qty, activeColorName)}
                      className="w-full bg-background/90 backdrop-blur-sm border-none h-10"
                      size="sm"
                    />
                  </div>
                ) : (
                  <Button
                    onClick={handleAddToCart}
                    className="flex-1 bg-background/90 text-foreground hover:bg-primary hover:text-primary-foreground border-none backdrop-blur-sm uppercase text-[10px] tracking-widest h-10"
                  >
                    {t("shop.product.addToCart")}
                  </Button>
                )
              )}
              {variant !== "wishlist" && (
                <div className="flex gap-2">
                  
                  {!isAdmin && (
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={toggleWishlist}
                      className="bg-background/90 border-none backdrop-blur-sm h-10 w-10 rounded-full transition-colors"
                    >
                      <motion.span
                        key={isWishlisted ? "on" : "off"}
                        initial={{ scale: 0.6 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 500, damping: 14 }}
                        className="inline-flex"
                      >
                        <Heart className={cn("w-4 h-4 transition-all", isWishlisted ? "fill-primary text-primary scale-110" : "text-foreground")} />
                      </motion.span>
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Image - always links to product detail page */}
          <div className={cn(
            "w-full h-full relative overflow-hidden transition-opacity duration-500",
            isOutOfStock ? "opacity-40" : "opacity-100"
          )}>
            <Link href={productHref} className="absolute inset-0 block">
              <div className="absolute inset-0 transition-all duration-700 ease-in-out md:group-hover:scale-110">
                {displayImage ? (
                  <Image
                    src={optimizeImage(displayImage, 600)}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-muted animate-pulse" />
                )}
              </div>
            </Link>
          </div>
        </div>

        {/* --- PRODUCT INFO (links to product page) --- */}
        <div className={cn(
          "py-2 transition-opacity duration-500",
          isOutOfStock ? "opacity-50" : "opacity-100"
        )}>
          <Link href={productHref} className="block">
            <div className="flex justify-between items-center gap-2">
              <h3
                className={cn(
                  "font-heading text-sm md:text-lg truncate min-w-0 flex-1 transition-colors",
                  onDark ? "md:group-hover:text-primary-foreground/70" : "md:group-hover:text-primary"
                )}
              >
                {product.name}
              </h3>
              {product.rating && (
                <div className="flex items-center text-primary/80 shrink-0">
                  <Star className="w-3 h-3 fill-current" />
                  <span className={cn("text-[10px] ml-1 font-sans font-medium", onDark ? "text-primary-foreground/70" : "text-muted-foreground")}>{product.rating}</span>
                </div>
              )}
            </div>
          </Link>

          <div className="flex items-center justify-between gap-2">
            <Link href={productHref} className={cn("flex flex-1 min-w-0 items-center", quickAdd ? "flex-wrap gap-x-2" : "gap-3")}>
              <span className="text-sm md:text-base font-bold">
                ₹{(effBasePrice - (product.discount || 0)).toLocaleString()}
              </span>
              {(product.discount || 0) > 0 && (
                <span className={cn("text-xs line-through opacity-50", onDark ? "text-primary-foreground/70" : "text-muted-foreground")}>
                  ₹{effBasePrice.toLocaleString()}
                </span>
              )}
            </Link>
            {quickAdd && !isOutOfStock && <QuickAddButton product={product} />}
          </div>
        </div>
      </div>
    </>
  );
}
