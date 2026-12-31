"use client";

import { EMAIL_RE, STOCK_NOTIFY_CHANGE_EVENT } from "@/constants/constants";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Bell, BellRing } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/TranslationContext";
import { NotifyService } from "@/services/notify";
import { usePushStore } from "@/store/pushStore";

const storageKey = (productId: string) => `stock_notify_${productId}`;

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(STOCK_NOTIFY_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(STOCK_NOTIFY_CHANGE_EVENT, onChange);
  };
}

/** "Notify me when available" for an out-of-stock product. Guests enter an email; signed-in shoppers need one tap. */
export function NotifyMe({ productId }: { productId: string }) {
  const { t } = useTranslation();
  const { data: session } = useSession();
  const accountEmail = session?.user?.email ?? "";

  const { load: loadPush, turnOn: turnOnPush } = usePushStore();
  useEffect(() => { loadPush(); }, [loadPush]);

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // A successful request is remembered on this device. The server snapshot is
  // always null, so SSR and hydration render identically.
  const savedEmail = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(storageKey(productId)),
    () => null
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const target = (accountEmail || email).trim();
    if (!EMAIL_RE.test(target)) {
      setEmailError(t("common.invalidEmail"));
      return;
    }

    setSubmitting(true);
    // Also notify this device if they allow it; the email goes out either way.
    void turnOnPush("product", productId);
    try {
      const res = await NotifyService.whenBackInStock(productId, accountEmail ? undefined : target);
      if (res.inStock) {
        toast.info(t("shop.product.details.notify.nowAvailable"));
        return;
      }
      localStorage.setItem(storageKey(productId), target);
      window.dispatchEvent(new Event(STOCK_NOTIFY_CHANGE_EVENT));
      toast.success(t("shop.product.details.notify.success"));
    } catch (error) {
      toast.error(error instanceof Error && error.message ? error.message : t("shop.product.details.notify.error"));
    } finally {
      setSubmitting(false);
    }
  };

  if (savedEmail) {
    return (
      <div className="space-y-2">
        <Button variant="outline" disabled className="w-full h-12 uppercase tracking-[0.2em] text-xs border-primary gap-2">
          <BellRing className="w-4 h-4" />
          {t("shop.product.details.notify.notified")}
        </Button>
        <p className="text-xs text-muted-foreground text-center">
          {t("shop.product.details.notify.confirmation").replace("{email}", savedEmail)}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      {!accountEmail && (
        <div className="space-y-2">
          <Input
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            value={email}
            onChange={(e) => { setEmail(e.target.value); setEmailError(""); }}
            placeholder={t("shop.product.details.notify.emailPlaceholder")}
            aria-label={t("shop.product.details.notify.emailPlaceholder")}
            aria-invalid={!!emailError}
            className="h-12"
            required
          />
          {emailError && <p role="alert" className="text-xs text-destructive">{emailError}</p>}
        </div>
      )}
      <Button
        type="submit"
        variant="outline"
        disabled={submitting}
        className="w-full h-12 uppercase tracking-[0.2em] text-xs border-primary gap-2"
      >
        <Bell className="w-4 h-4" />
        {submitting ? t("shop.product.details.notify.sending") : t("shop.product.details.notify.notifyMe")}
      </Button>
    </form>
  );
}
