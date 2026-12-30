"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCheckoutStore } from "@/store/checkoutStore";
import { useAddressStore } from "@/store/addressStore";
import { useEffect, useState } from "react";
import { getShippingErrorKeys, joinName, splitFullName } from "@/utils/helper";
import { trackEvent } from "@/lib/analytics";
import type { ShippingAddress } from "@/types";
import { MapPin, Loader2, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useTranslation } from "@/context/TranslationContext";
import dynamic from "next/dynamic";

// The location picker pulls in the (large) country-state-city dataset - load it
// lazily so it never blocks the rest of the checkout form from rendering.
const LocationSelector = dynamic(
  () => import("@/components/common/LocationSelector").then((m) => m.LocationSelector),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center gap-2 h-10 text-muted-foreground text-sm">
        <Loader2 className="w-4 h-4 animate-spin" /> Loading location…
      </div>
    ),
  }
);

export function ShippingForm() {
  const { t } = useTranslation();
  const { shippingAddress, setShippingAddress, showShippingErrors, setShowShippingErrors } = useCheckoutStore();
  const { addresses: savedAddresses, isLoading, fetchAddresses } = useAddressStore();
  const [fullName, setFullName] = useState(() => joinName(shippingAddress.firstName, shippingAddress.lastName));

  useEffect(() => {
    trackEvent("checkout_start");
    return () => setShowShippingErrors(false);
  }, [setShowShippingErrors]);

  const errors: Partial<Record<keyof ShippingAddress, string>> = showShippingErrors
    ? Object.fromEntries(Object.entries<string>(getShippingErrorKeys(shippingAddress)).map(([field, key]) => [field, t(key)]))
    : {};

  useEffect(() => {
    // Country is fixed to India for now.
    if (!shippingAddress.country) setShippingAddress({ country: "India" });
    fetchAddresses();
  }, []);

  const handleFullNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFullName(e.target.value);
    setShippingAddress(splitFullName(e.target.value));
  };

  const handleSelectAddress = (addr: any) => {
    setFullName(joinName(addr.firstName, addr.lastName));
    setShippingAddress({
      firstName: addr.firstName || "",
      lastName: addr.lastName || "",
      street: addr.street || "",
      city: addr.city || "",
      state: addr.state || "",
      zipCode: addr.zipCode || "",
      country: addr.country || "India",
      phone: addr.phone || "",
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    // Map IDs to store keys
    const fieldMap: Record<string, string> = {
      "address": "street",
      "city": "city",
      "state": "state",
      "zip": "zipCode",
      "phone": "phone"
    };
    const field = fieldMap[id];
    if (field) {
      setShippingAddress({ [field]: value });
    }
  };

  return (
    <div id="shipping-form" className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-700">
      <div className="flex justify-end empty:hidden">
        {savedAddresses.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" className="h-10 text-spaced-bold gap-2 border-primary/20 hover:border-primary/20">
                {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <MapPin className="w-3 h-3" />}
                {t("cart.checkout.shipping.useSavedAddress")} <ChevronDown className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72 bg-background border border-border/50 shadow-luxury p-2 z-[100]">
              {savedAddresses.map((addr) => (
                <DropdownMenuItem
                  key={addr.id}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectAddress(addr);
                  }}
                  className="flex flex-col items-start gap-1 p-3 cursor-pointer hover:bg-secondary/50 rounded-sm focus:bg-secondary/50 outline-none"
                >
                  <div className="flex items-center gap-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider">{joinName(addr.firstName, addr.lastName)}</p>
                  </div>
                  <p className="text-[10px] text-primary font-medium">{addr.street}</p>
                  <p className="text-[9px] text-muted-foreground italic">{addr.city}, {addr.state} {addr.zipCode}</p>
                  {addr.isDefault && <span className="text-[8px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-bold">{t("cart.checkout.shipping.default")}</span>}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="full-name" className="text-spaced-bold opacity-60">{t("common.fullName")}</Label>
          <Input
            id="full-name"
            placeholder={t("cart.checkout.shipping.placeholders.fullName")}
            value={fullName}
            onChange={handleFullNameChange}
            aria-invalid={!!errors.firstName}
            className="rounded-md border-muted-foreground/30 h-12 focus-visible:ring-primary bg-transparent"
          />
          {errors.firstName && <p className="text-xs text-destructive">{errors.firstName}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className="text-spaced-bold opacity-60">{t("account.addresses.form.phone")}</Label>
          <div className={cn("flex h-12 items-center rounded-md border border-muted-foreground/30 bg-transparent focus-within:ring-2 focus-within:ring-primary", errors.phone && "border-destructive")}>
            <span className="px-4 text-sm font-medium text-muted-foreground select-none">+91</span>
            <span aria-hidden className="h-6 w-px bg-muted-foreground/30" />
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder={t("cart.checkout.shipping.placeholders.phone")}
              value={(shippingAddress.phone || "").replace(/^\+91[\s-]*/, "")}
              onChange={(e) => setShippingAddress({ phone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
              aria-invalid={!!errors.phone}
              className="h-full flex-1 min-w-0 bg-transparent px-4 text-sm outline-none placeholder:text-muted-foreground/60"
            />
          </div>
          {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
        </div>

        <div className="md:col-span-2 space-y-2">
          <Label htmlFor="address" className="text-spaced-bold opacity-60">{t("common.streetAddress")}</Label>
          <Input
            id="address"
            placeholder={t("cart.checkout.shipping.placeholders.street")}
            value={shippingAddress.street || ""}
            onChange={handleChange}
            aria-invalid={!!errors.street}
            className="rounded-md border-muted-foreground/30 h-12 focus-visible:ring-primary bg-transparent"
          />
          {errors.street && <p className="text-xs text-destructive">{errors.street}</p>}
        </div>

        <div className="md:col-span-2">
          <LocationSelector
            values={{
              country: shippingAddress.country || "India",
              state: shippingAddress.state || "",
              city: shippingAddress.city || "",
              zipCode: shippingAddress.zipCode || "",
            }}
            onChange={(field, value) => setShippingAddress({ [field]: value })}
            labelClassName="text-spaced-bold opacity-60"
            allowedCountries={["India"]}
            hideCountry // country field hidden for now; fixed to India
            inlineRow
            errors={errors}
          />
        </div>
      </div>
    </div>
  );
}
