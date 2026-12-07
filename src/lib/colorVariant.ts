import type { CSSProperties } from "react";
import type { ColorVariant } from "@/types";

export function swatchStyle(hex: string, hex2?: string | null): CSSProperties {
  if (hex2) {
    return { background: `linear-gradient(135deg, ${hex} 0 50%, ${hex2} 50% 100%)` };
  }
  return { backgroundColor: hex };
}

type PricingProduct = {
  price: number;
  discount?: number | null;
  stock: number;
  images: string[];
  colors?: unknown;
};

export type ResolvedVariant = {
  /** Net unit price (per-color price if set, else base price) minus discount. */
  price: number;
  /** Gross unit price before discount. */
  basePrice: number;
  /** Effective available stock for the selected color (or the product). */
  stock: number;
  /** Primary image for the selected color (or the product). */
  image: string;
  /** Selected color's hex, if any. */
  colorHex: string;
  /** Whether the product defines any color variants. */
  hasVariants: boolean;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Resolves the price/stock/image for a product given a selected color.
 * A color may override the final price and/or the discount %; each falls back
 * to the product's own value independently. Stock comes from the base product.
 */
export function resolveVariant(
  product: PricingProduct,
  color?: string | null
): ResolvedVariant {
  const colors = Array.isArray(product.colors)
    ? (product.colors as ColorVariant[])
    : [];
  const variant = color ? colors.find((c) => c.name === color) : undefined;
  const image = variant?.images?.[0] || product.images?.[0] || "";

  const globalDiscount = product.discount || 0;
  const priceOverride = Number(variant?.price);
  const pctOverride = Number(variant?.discountPercent);
  const hasPrice = variant?.price != null && Number.isFinite(priceOverride) && priceOverride > 0;
  const hasPct = variant?.discountPercent != null && Number.isFinite(pctOverride) && pctOverride >= 0 && pctOverride < 100;

  let net = product.price - globalDiscount;
  let basePrice = product.price;
  if (hasPrice || hasPct) {
    const globalPct = product.price > 0 ? (globalDiscount / product.price) * 100 : 0;
    const pct = hasPct ? pctOverride : globalPct;
    if (hasPrice) {
      net = priceOverride;
      basePrice = round2(priceOverride / (1 - pct / 100));
    } else {
      net = round2(product.price * (1 - pct / 100));
    }
  }

  return {
    price: net,
    basePrice,
    stock: product.stock,
    image,
    colorHex: variant?.hex ?? "",
    hasVariants: colors.length > 0,
  };
}
