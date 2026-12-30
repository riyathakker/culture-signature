import { PRODUCT_DETAIL_FIELDS, PRODUCT_DETAIL_MAX_LENGTH } from "@/constants/constants";
import type { ProductDetailFields } from "@/types";

/** Optional product details from a request body; blanks become null. Returns null if any value is invalid. */
export function parseProductDetails(body: Record<string, unknown>): ProductDetailFields | null {
  const details: ProductDetailFields = {};
  for (const field of PRODUCT_DETAIL_FIELDS) {
    const value = body[field];
    if (value === undefined) continue;
    if (value !== null && typeof value !== "string") return null;
    const text = value?.trim() ?? "";
    if (text.length > PRODUCT_DETAIL_MAX_LENGTH) return null;
    details[field] = text || null;
  }
  return details;
}
