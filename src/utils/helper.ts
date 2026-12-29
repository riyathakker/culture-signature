import { INDIAN_PINCODE_REGEX, RAZORPAY_SCRIPT_SRC } from "@/constants/constants";
import type { ShippingAddress } from "@/types";

export const convertINRToDiscountPercentage = (originalPrice: number, discountPrice: number) => {
    if (originalPrice <= 0 || discountPrice <= 0) {
        return null;
    }
    return Math.round((discountPrice / originalPrice) * 100);
};

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function nameToIsoCode(
  list: { name: string; isoCode: string }[],
  name: string
) {
  return list.find((i) => i.name === name)?.isoCode ?? "";
}

/** Translation key of the problem with each invalid shipping field; empty when the address is complete. */
export function getShippingErrorKeys(address: ShippingAddress) {
  const errors: Partial<Record<keyof ShippingAddress, string>> = {};
  if (!address.firstName?.trim()) errors.firstName = "account.addresses.form.validation.fullName";
  if (!address.phone?.trim()) errors.phone = "account.addresses.form.validation.phone";
  if (!address.street?.trim()) errors.street = "account.addresses.form.validation.street";
  if (!address.state) errors.state = "account.addresses.form.validation.state";
  if (!address.city) errors.city = "account.addresses.form.validation.city";
  if (!address.zipCode) errors.zipCode = "account.addresses.form.validation.zipCode";
  else if (!isIndianPincode(address.zipCode)) errors.zipCode = "shop.product.details.pincode.invalid";
  return errors;
}

export const isIndianPincode = (pin: unknown) => typeof pin === "string" && INDIAN_PINCODE_REGEX.test(pin);

export function getDeliveryDays(pin: string): number {
  const first = parseInt(pin[0], 10);
  // Metro zones (1,2,4,6) → faster; remote (7,8,9) → slower
  if ([1, 2, 4, 6].includes(first)) return 3;
  if ([3, 5].includes(first)) return 4;
  return 6;
}

export function addBusinessDays(days: number): string {
  const d = new Date();
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) added++;
  }
  return d.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });
}

// Inject the Razorpay checkout script once and resolve when it's ready.
export function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window !== "undefined" && window.Razorpay) return resolve();
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${RAZORPAY_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Failed to load payment gateway")));
      return;
    }
    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_SRC;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load payment gateway"));
    document.body.appendChild(script);
  });
}

/** Badge colours for an order status; `tinted` adds a faint background (detail page). */
export function orderStatusClass(status: string, tinted = false): string {
  switch (status) {
    case "DELIVERED":
      return tinted ? "border-green-700 text-green-700 bg-green-700/5" : "border-green-700 text-green-700";
    case "PENDING":
      return tinted ? "border-amber-500 text-amber-500 bg-amber-500/5" : "border-amber-500 text-amber-500";
    case "CANCELLED":
      return tinted ? "border-destructive text-destructive bg-destructive/5" : "border-destructive text-destructive";
    default:
      return tinted ? "border-primary text-primary bg-primary/5" : "border-primary text-primary";
  }
}

/** Currency display used by the admin tables ("₹1,234", no decimals). */
export const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);

/** Plain rupee amount for emails ("₹1,234"). */
export const formatInr = (n: number) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export const escapeHtml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Midnight (local) of the given date, as a timestamp. */
export const startOfDay = (d: string | Date) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.getTime();
};

/** Splits a single "full name" input into the first/last pair the schema stores. */
export const splitFullName = (full: string) => {
  const [firstName = "", ...rest] = full.trim().split(/\s+/);
  return { firstName, lastName: rest.join(" ") };
};

export const joinName = (firstName?: string | null, lastName?: string | null) =>
  [firstName, lastName].filter(Boolean).join(" ");
