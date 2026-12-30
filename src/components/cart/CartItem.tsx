"use client";

import Image from "next/image";
import { useCartStore, CartItem as CartItemType } from "@/store/cartStore";
import { ImageLightbox } from "@/components/common/ImageLightbox";
import { QuantitySelector } from "@/components/common/QuantitySelector";
import { useTranslation } from "@/context/TranslationContext";
import { optimizeImage } from "@/lib/imageUrl";
import { cn } from "@/lib/utils";

interface CartItemProps {
  item: CartItemType;
  variant?: "drawer" | "page";
  onMoveToWishlist?: () => void;
}


export function CartItem({ item, variant = "drawer", onMoveToWishlist }: CartItemProps) {
  return <CartPageRow item={item} onMoveToWishlist={onMoveToWishlist} compact={variant === "drawer"} />;
}

function CartPageRow({ item, onMoveToWishlist, compact }: { item: CartItemType; onMoveToWishlist?: () => void; compact: boolean }) {
  const { t } = useTranslation();
  const { removeItem, updateQuantity } = useCartStore();
  const linkClass = "text-[11px] text-muted-foreground underline underline-offset-4 decoration-border hover:text-primary hover:decoration-primary transition-colors";

  const image = (
    <div className="relative w-20 h-24 md:w-24 md:h-28 shrink-0 overflow-hidden rounded-sm bg-secondary/30">
      {item.image ? (
        <ImageLightbox src={item.image} alt={item.name} className="w-full h-full">
          <Image src={optimizeImage(item.image, 256)} alt={item.name} fill className="object-cover" sizes="128px" />
        </ImageLightbox>
      ) : (
        <div className="w-full h-full bg-muted flex items-center justify-center">
          <span className="text-muted-foreground font-serif text-xs">{t("cart.item.noImage")}</span>
        </div>
      )}
    </div>
  );

  const soldOut = item.stock <= 0 && <p className="text-xs text-destructive">{t("shop.product.details.soldOut")}</p>;

  const actions = (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <button type="button" onClick={() => removeItem(item.id, item.color)} className={linkClass}>
        {t("common.remove")}
      </button>
      {onMoveToWishlist && (
        <button type="button" onClick={onMoveToWishlist} className={linkClass}>
          {t("cart.item.moveToWishlist")}
        </button>
      )}
    </div>
  );

  const stepper = (
    <QuantitySelector
      quantity={item.quantity}
      onUpdate={(newQty) => (newQty === 0 ? removeItem(item.id, item.color) : updateQuantity(item.id, newQty, item.color))}
      size="sm"
      max={item.stock}
    />
  );

  const price = (
    <div className="text-right">
      <p className="text-sm md:text-base font-bold">₹{(item.price * item.quantity).toLocaleString("en-IN")}</p>
      {item.quantity > 1 && (
        <p className="text-[11px] text-muted-foreground">₹{item.price.toLocaleString("en-IN")} {t("cart.item.each")}</p>
      )}
    </div>
  );

  return (
    <>
      <div className={cn("flex gap-3 p-3", !compact && "md:hidden")}>
        {image}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="space-y-0.5">
            <h4 className="font-heading text-base leading-tight">{item.name}</h4>
            {soldOut}
          </div>
          <div className="flex items-center justify-between gap-3">
            {stepper}
            {price}
          </div>
          {actions}
        </div>
      </div>

      {!compact && (
      <div className="hidden md:flex gap-4 p-5">
        {image}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
          <div className="space-y-0.5">
            <h4 className="font-heading text-lg leading-tight">{item.name}</h4>
            {item.description && <p className="text-xs text-muted-foreground line-clamp-2">{item.description}</p>}
            {soldOut}
          </div>
          {actions}
        </div>
        <div className="flex flex-col items-end justify-between shrink-0">
          {price}
          {stepper}
        </div>
      </div>
      )}
    </>
  );
}
