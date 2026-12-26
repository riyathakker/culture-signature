"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { useCartStore, CartItem as CartItemType } from "@/store/cartStore";
import { QuantitySelector } from "@/components/common/QuantitySelector";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/context/TranslationContext";
import { optimizeImage } from "@/lib/imageUrl";

interface CartItemProps {
  item: CartItemType;
  variant?: "drawer" | "page";
}


export function CartItem({ item, variant = "drawer" }: CartItemProps) {
  const { t } = useTranslation();
  const { removeItem, updateQuantity } = useCartStore();

  return (
    <div className={cn(
      "flex gap-4 py-4",
      variant === "page" ? "p-4 md:p-6 md:gap-8 rounded-xl border border-border/60 bg-card" : "border-b border-border/50 last:border-0"
    )}>
      <div className={cn(
        "bg-secondary/30 rounded-sm overflow-hidden flex-shrink-0 relative",
        variant === "page" ? "w-24 h-32 md:w-32 md:h-40" : "w-20 h-28"
      )}>
        <div className="absolute inset-0 bg-luxury-gradient opacity-10" />
        {item.image ? (
          <Image
            src={optimizeImage(item.image, 256)}
            alt={item.name}
            fill
            className="object-cover transition-transform duration-700 hover:scale-105"
            sizes="128px"
          />
        ) : (
          <div className="w-full h-full bg-muted flex items-center justify-center">
            <span className="text-muted-foreground font-serif text-xs">{t("cart.item.noImage")}</span>
          </div>
        )}
      </div>

      <div className={cn("flex-1 flex flex-col py-1", variant === "page" && "justify-between")}>
        <div className="space-y-1">
          <div className="flex justify-between items-start gap-2">
            <h4 className={cn(
              "font-heading leading-tight",
              variant === "page" ? "text-xl md:text-2xl" : "text-lg"
            )}>
              {item.name}
            </h4>
            {variant === "page" && (
              <button
                onClick={() => removeItem(item.id, item.color)}
                className="text-muted-foreground hover:text-primary transition-all p-1 rounded-full hover:bg-secondary/50 group"
              >
                <X className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </button>
            )}
          </div>
          {item.color && (
            <div className="flex items-center gap-1.5">
              {item.colorHex && (
                <span
                  className="inline-block w-3 h-3 rounded-full border border-border/50"
                  style={{ backgroundColor: item.colorHex }}
                />
              )}
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                {item.color}
              </span>
            </div>
          )}
        </div>

        <div className={cn("flex flex-col gap-3", variant === "page" ? "mt-4" : "flex-1")}>
          <div>
            <p className={cn(
              "font-medium",
              variant === "page" ? "text-lg" : "text-sm"
            )}>
              ₹{(item.price * item.quantity).toLocaleString()}
            </p>
            {item.quantity > 1 && (
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
                ₹{item.price.toLocaleString()} {t("cart.item.each")}
              </p>
            )}
          </div>
          <QuantitySelector
            quantity={item.quantity}
            onUpdate={(newQty) => {
              if (newQty === 0) {
                removeItem(item.id, item.color);
              } else {
                updateQuantity(item.id, newQty, item.color);
              }
            }}
            size="sm"
            className="self-start mt-auto"
          />
        </div>
      </div>
    </div>
  );
}
