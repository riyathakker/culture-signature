"use client";

import { toast } from "sonner";
import { useState } from "react";
import { useRouter } from "nextjs-toploader/app";
import { Heart, Loader2, Share2 } from "lucide-react";
import { useWishlistStore } from "@/store/wishlistStore";
import { cn } from "@/lib/utils";
import { swatchStyle, resolveVariant } from "@/lib/colorVariant";
import { Button } from "@/components/ui/button";
import { useCartStore, CartItem } from "@/store/cartStore";
import { useSession } from "next-auth/react";
import { useTranslation } from "@/context/TranslationContext";
import { ShareDialog } from "./ShareDialog";
import { PageTitle } from "../common/PageTitle";
import { ProductDetails } from "./ProductDetails";
import { QuantitySelector } from "../common/QuantitySelector";
import { PincodeChecker } from "./PincodeChecker";
import { NotifyMe } from "./NotifyMe";
import { ROUTES } from "@/constants/routes";
import type { ColorVariant, ProductDetailFields } from "@/types";
import { convertINRToDiscountPercentage } from "@/utils/helper";

interface ProductInfoProps {
  product: {
    id: string;
    name: string;
    price: number;
    discount: number;
    category: string;
    description: string;
    images: string[];
    stock: number;
    colors?: ColorVariant[] | null;
  } & ProductDetailFields;
  onColorChange?: (images: string[]) => void;
}

export function ProductInfo({ product, onColorChange }: ProductInfoProps) {
  const [isBuying, setIsBuying] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const colors = product.colors ?? [];
  const [activeColor, setActiveColor] = useState<ColorVariant | null>(colors.length > 0 ? colors[0] : null);
  const { t } = useTranslation();
  const router = useRouter();

  const { data: session, status } = useSession();
  const isAdmin = session?.user && (session.user as any).role === "ADMIN";
  const { addItem, items, updateQuantity, removeItem } = useCartStore();

  const activeColorName = activeColor?.name || "";
  const variant = resolveVariant(product, activeColorName);
  const effBasePrice = variant.basePrice;
  const effStock = variant.stock;
  const effImage = variant.image;
  const effNetPrice = variant.price;

  const cartItem = items.find(
    (i) => i.id === product.id && (i.color || "") === activeColorName
  );
  const addToWishlist = useWishlistStore((s) => s.addItem);
  const removeFromWishlist = useWishlistStore((s) => s.removeItem);
  const isWishlisted = useWishlistStore((s) => s.items.some((i) => i.id === product.id));

  const toggleWishlist = () => {
    if (status !== "authenticated") {
      toast.info(t("wishlist.signInRequired"));
      router.push(`/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (isWishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product as any);
    }
  };

  const buildCartItem = (): CartItem => ({
    id: product.id,
    name: product.name,
    description: product.description || "",
    price: effNetPrice,
    quantity: 1,
    image: effImage,
    stock: effStock,
    color: activeColorName,
    colorHex: activeColor?.hex || "",
  });

  const handleAddToCart = () => {
    addItem(buildCartItem());
  };

  const handleBuyNow = async () => {
    setIsBuying(true);
    if (!cartItem) await addItem(buildCartItem());
    setIsBuying(false);
    router.push(
      status === "authenticated"
        ? ROUTES.CHECKOUT
        : `${ROUTES.AUTH.LOGIN}?callbackUrl=${encodeURIComponent(ROUTES.CHECKOUT)}`
    );
  };
  const isOutOfStock = effStock === 0;
  const discountPercentage = convertINRToDiscountPercentage(effBasePrice, effBasePrice - effNetPrice);
  return (
    <div className="space-y-4 flex-1">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <PageTitle className="mb-0">{product.name}</PageTitle>
          <div className="flex items-center gap-2">
            {!isAdmin && (
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full"
                onClick={toggleWishlist}
                aria-label={isWishlisted ? t("shop.product.details.removeFromWishlist") : t("shop.product.details.addToWishlist")}
              >
                <Heart className={cn("w-5 h-5 transition-all", isWishlisted ? "fill-primary text-primary scale-110" : "")} />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              onClick={() => setShareOpen(true)}
              aria-label={t("shop.product.details.shareAria")}
            >
              <Share2 className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-2xl font-medium">₹{effNetPrice.toLocaleString()}</span>
        {effBasePrice > effNetPrice && (
          <span className="text-base text-muted-foreground line-through opacity-50">₹{effBasePrice.toLocaleString()}</span>
        )}
        {discountPercentage && !isOutOfStock && (
          <span className="text-spaced-bold bg-success/90 text-white px-2 py-1">
            {discountPercentage}% {t("shop.product.off")}
          </span>
        )}
      </div>

      {colors.length > 0 && (
        <div className="space-y-2">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
            {t("shop.product.details.color")}: <span className="text-foreground font-bold">{activeColor?.name || ""}</span>
            {activeColor && effStock > 0 && effStock <= 5 && (
              <span className="ml-2 text-primary/70 normal-case tracking-normal">{t("shop.product.details.onlyLeft", { count: effStock })}</span>
            )}
            {activeColor && effStock === 0 && (
              <span className="ml-2 text-destructive normal-case tracking-normal">{t("shop.product.details.soldOut")}</span>
            )}
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            {colors.map((c, i) => {
              const soldOut = c.stock != null && Number(c.stock) === 0;
              const isActive = activeColor === c;
              return (
                <button
                  key={i}
                  type="button"
                  title={soldOut ? `${c.name} - ${t("shop.product.details.soldOut")}` : c.name}
                  onClick={() => {
                    setActiveColor(c);
                    onColorChange?.(c.images ?? []);
                  }}
                  className={cn(
                    "relative w-7 h-7 rounded-full border-2 transition-all",
                    isActive
                      ? "border-foreground scale-110 shadow-md"
                      : "border-transparent hover:border-foreground/40",
                    soldOut && "opacity-40"
                  )}
                  style={swatchStyle(c.hex, c.hex2)}
                >
                  {soldOut && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="w-full h-px bg-foreground rotate-45" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {product.description && (
        <p className="text-base leading-relaxed text-muted-foreground">{product.description}</p>
      )}

      {!isAdmin && (
        <div className="pt-3 mb-2">
          {effStock === 0 ? (
            <NotifyMe productId={product.id} />
          ) : (
            <div className="flex gap-3">
              {cartItem ? (
                <QuantitySelector
                  quantity={cartItem.quantity}
                  min={0}
                  max={effStock}
                  onUpdate={(qty) => qty === 0 ? removeItem(product.id, activeColorName) : updateQuantity(product.id, qty, activeColorName)}
                  className="flex-1 h-12 border rounded-sm"
                />
              ) : (
                <Button onClick={handleAddToCart} className="flex-1 h-12 uppercase tracking-[0.2em] text-xs">
                  {t("shop.product.addToCart")}
                </Button>
              )}
              <Button onClick={handleBuyNow} disabled={isBuying} variant="outline" className="flex-1 h-12 uppercase tracking-[0.2em] text-xs border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                {isBuying && <Loader2 className="animate-spin" />}
                {t("shop.product.details.buyNow")}
              </Button>
            </div>
          )}
        </div>
      )}

      {!isAdmin && <PincodeChecker />}

      <ProductDetails product={product} />

      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        productName={product.name}
        productImage={product.images?.[0]}
      />
    </div>
  );
}
