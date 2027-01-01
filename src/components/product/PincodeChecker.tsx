"use client";
import { getDeliveryDays, addBusinessDays, isIndianPincode } from "@/utils/helper";

import { PINCODE_STORAGE_KEY } from "@/constants/constants";
import { useState } from "react";
import { Truck, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/TranslationContext";
import { ProductAccordionItem } from "./ProductAccordionItem";

type Status = "idle" | "loading" | "ok" | "error";

interface Result {
  pin: string;
  days: number;
  by: string;
}

export function PincodeChecker() {
  const { t } = useTranslation();
  const [input, setInput] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem(PINCODE_STORAGE_KEY) ?? "" : ""
  );
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<Result | null>(null);

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    const pin = input.trim();
    if (!isIndianPincode(pin)) {
      setStatus("error");
      setResult(null);
      return;
    }
    setStatus("loading");
    // Simulate a short API round-trip
    setTimeout(() => {
      const days = getDeliveryDays(pin);
      const by = addBusinessDays(days);
      setResult({ pin, days, by });
      setStatus("ok");
      localStorage.setItem(PINCODE_STORAGE_KEY, pin);
    }, 600);
  };

  return (
    <ProductAccordionItem value="delivery" title={t("shop.product.details.pincode.title")} icon={Truck}>
      <div className="space-y-2">
        <label htmlFor="delivery-pincode" className="block text-sm text-muted-foreground">
          {t("shop.product.details.pincode.hint")}
        </label>
        <form onSubmit={check} className="flex gap-2">
          <Input
            id="delivery-pincode"
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            value={input}
            suppressHydrationWarning
            aria-invalid={status === "error"}
            aria-describedby="delivery-pincode-result"
            onChange={(e) => {
              setInput(e.target.value.replace(/\D/g, ""));
              setStatus("idle");
              setResult(null);
            }}
            placeholder={t("shop.product.details.pincode.placeholder")}
            className="h-12 flex-1 px-4 md:text-base"
          />
          <Button type="submit" disabled={status === "loading"} className="h-12 min-w-20 px-5 text-base">
            {status === "loading"
              ? <Loader2 className="h-4 w-4 animate-spin" />
              : t("shop.product.details.pincode.checkBtn")}
          </Button>
        </form>

        <div id="delivery-pincode-result" role="status" className="text-sm">
          {status === "ok" && result && (
            <p className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              <span>
                {t("shop.product.details.pincode.estimatedBy")}{" "}
                <span className="font-medium">{result.by}</span>{" "}
                <span className="text-muted-foreground">{t("shop.product.details.pincode.businessDays", { count: result.days })}</span>
              </span>
            </p>
          )}
          {status === "error" && (
            <p className="flex items-center gap-2 text-destructive">
              <XCircle className="h-4 w-4 shrink-0" />
              {t("shop.product.details.pincode.invalid")}
            </p>
          )}
        </div>
      </div>
    </ProductAccordionItem>
  );
}
