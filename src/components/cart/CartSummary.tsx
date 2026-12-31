"use client";
import { ImageLightbox } from "@/components/common/ImageLightbox";
import { getShippingErrorKeys, joinName, loadRazorpayScript } from "@/utils/helper";

import { translate } from "@/lib/translate";
import { FREE_SHIPPING_THRESHOLD, ORDER_CONFIRM_DELAY_MS, ORDER_CONFIRM_TRIES, PAYMENT_TIMEOUT_MS, PAYMENT_WINDOW_SECONDS, SHIPPING_COST, WHATSAPP_BUSINESS_NUMBER } from "@/constants/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useCartStore, cartLineKey } from "@/store/cartStore";
import { useCheckoutStore } from "@/store/checkoutStore";
import { useAccountStore } from "@/store/accountStore";
import { useAddressStore } from "@/store/addressStore";
import { useOrderStore } from "@/store/orderStore";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { ShieldCheck, Lock, ArrowRight, X, Loader2, ChevronDown, TicketPercent } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { redirect } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import { useSession } from "next-auth/react";
import { useTranslation } from "@/context/TranslationContext";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { tagSession, trackEvent } from "@/lib/analytics";
import { request } from "@/lib/request";

class PaymentIncompleteError extends Error {}
class UnavailableError extends Error {}
class PaidUnconfirmedError extends Error {}

/** The customer has already paid here, so a slow or failed reply is tried again. Repeats are safe on the server. */
async function confirmPaidOrder(body: string): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    const response = await request("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      timeoutMs: PAYMENT_TIMEOUT_MS,
    }).catch(() => null);
    if (response && response.status < 500) return response;
    if (attempt === ORDER_CONFIRM_TRIES) throw new PaidUnconfirmedError(translate("api.paymentBeingConfirmed"));
    await new Promise((resolve) => setTimeout(resolve, ORDER_CONFIRM_DELAY_MS));
  }
}

interface OrderSummaryProps {
  variant?: "cart" | "checkout";
}

export function OrderSummary({ variant = "cart" }: OrderSummaryProps) {
  const { t } = useTranslation();
  const { items, appliedPromo, setAppliedPromo, getDiscountAmount, clearCart } = useCartStore();
  const { shippingAddress, setShowShippingErrors, resetCheckout } = useCheckoutStore();
  const router = useRouter();
  const [promoCode, setPromoCode] = useState("");
  const [promoError, setPromoError] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [promoOpen, setPromoOpen] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [processingStage, setProcessingStage] = useState<"preparing" | "recording" | "whatsapp" | null>(null);
  const [showWhatsAppFallback, setShowWhatsAppFallback] = useState(false);
  const { data: session } = useSession();

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  if (subtotal <= 0 && !processingStage) {
    redirect(ROUTES.SHOPPING_BAG);
  }
  const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      setPromoError(t("cart.summary.messages.invalidCode"));
      return;
    }

    setPromoError("");
    setIsApplying(true);
    try {
      const response = await request(`/api/promos/${promoCode.toUpperCase()}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || t("cart.summary.messages.invalidOrExpiredCode"));
      }

      setAppliedPromo(data);
      setPromoCode("");
    } catch (error: any) {
      setPromoError(error.message || t("cart.summary.messages.invalidOrExpiredCode"));
      setAppliedPromo(null);
    } finally {
      setIsApplying(false);
    }
  };

  const removePromo = () => {
    setAppliedPromo(null);
  };

  const buildWhatsAppOrderMessage = () => {
    const lines = items.map((item, idx) =>
      `${idx + 1}. ${item.name}${item.color ? ` (${item.color})` : ""} x${item.quantity} - ₹${(item.price * item.quantity).toLocaleString("en-IN")}`
    );
    return [
      "Hi Culture Signature! ✨ I'd like to place the following order:",
      "",
      ...lines,
      "",
      `Grand Total: ₹${total.toLocaleString("en-IN")}`,
      "",
      `Shipping Details: ${joinName(shippingAddress.firstName, shippingAddress.lastName)}, ${shippingAddress.street}, ${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zipCode}`,
      `Phone: ${shippingAddress.phone}`,
      "",
      "Could you help me complete the payment and confirm this order?",
    ].join("\n");
  };

  const handleFinalize = async () => {
    if (Object.keys(getShippingErrorKeys(shippingAddress)).length > 0) {
      setShowShippingErrors(true);
      // The form can be off screen on phones, so bring the first problem into view.
      requestAnimationFrame(() => {
        const field = document.querySelector<HTMLElement>('#shipping-form [aria-invalid="true"]');
        field?.scrollIntoView({ behavior: "smooth", block: "center" });
        field?.focus({ preventScroll: true });
      });
      return;
    }

    setIsFinalizing(true);
    setProcessingStage("preparing");
    trackEvent("payment_started");
    try {
      const orderResponse = await request("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          promoCode: appliedPromo?.code,
          customerName: joinName(shippingAddress.firstName, shippingAddress.lastName),
          customerEmail: session?.user?.email || "guest@culturesignature.com",
          customerPhone: shippingAddress.phone,
          shippingAddress,
        }),
        timeoutMs: PAYMENT_TIMEOUT_MS,
      });

      if (!orderResponse.ok) {
        const err = await orderResponse.json().catch(() => ({}));
        const message = err.error || t("cart.summary.messages.paymentOrderError");
        throw orderResponse.status === 409 ? new UnavailableError(message) : new Error(message);
      }

      const { razorpay_order_id, amount, currency, key_id } = await orderResponse.json();

      await loadRazorpayScript();
      setProcessingStage(null);

      const payment = await new Promise<RazorpayCheckoutResponse>((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: key_id,
          order_id: razorpay_order_id,
          amount,
          currency,
          name: t("common.brandName"),
          description: t("cart.summary.title"),
          prefill: {
            name: joinName(shippingAddress.firstName, shippingAddress.lastName),
            email: session?.user?.email || "",
            contact: shippingAddress.phone,
          },
          theme: { color: "#95473D" },
          timeout: PAYMENT_WINDOW_SECONDS,
          handler: (response) => resolve(response),
          modal: {
            ondismiss: () => {
              void request("/api/razorpay/release", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ razorpay_order_id }),
                keepalive: true,
              }).catch(() => {});
              reject(new PaymentIncompleteError(t("cart.summary.messages.paymentFailed")));
            },
          },
        });
        rzp.on("payment.failed", (resp: any) =>
          reject(new PaymentIncompleteError(resp?.error?.description || t("cart.summary.messages.paymentFailed")))
        );
        rzp.open();
      });

      setProcessingStage("recording");

      const finalizeResponse = await confirmPaidOrder(JSON.stringify({
        items,
        promoCode: appliedPromo?.code,
        shippingAddress,
        razorpay_order_id: payment.razorpay_order_id,
        razorpay_payment_id: payment.razorpay_payment_id,
        razorpay_signature: payment.razorpay_signature,
      }));

      if (!finalizeResponse.ok) {
        const errData = await finalizeResponse.json().catch(() => ({}));
        const message = errData.error || t("cart.summary.messages.recordOrderError");
        throw finalizeResponse.status === 410 ? new UnavailableError(message) : new Error(message);
      }

      const order = await finalizeResponse.json();

      void clearCart();
      resetCheckout();
      markOrderDataStale();
      trackEvent("order_success");
      router.refresh();
      router.push(`/bag/checkout/success?id=${order.id}`);
    } catch (error: any) {
      console.error("Finalize error:", error);
      trackEvent("payment_failed");
      tagSession("payment_error", String(error.message).slice(0, 100));
      if (error instanceof PaidUnconfirmedError) {
        // Leave checkout so the customer can't pay twice.
        toast.warning(error.message, { duration: Infinity });
        markOrderDataStale();
        router.push(ROUTES.ACCOUNT.ORDERS);
        return;
      }
      // The fallback dialog already explains a failed or cancelled payment.
      if (!(error instanceof PaymentIncompleteError)) {
        toast.error(error.message || t("cart.summary.messages.orderError"), { duration: 10000 });
      }
      // WhatsApp can't help when the piece is gone or being bought.
      if (!(error instanceof UnavailableError)) setShowWhatsAppFallback(true);
      setProcessingStage(null);
      setIsFinalizing(false);
    }
  };

  const handleContinueViaWhatsApp = async () => {
    setProcessingStage("whatsapp");
    try {
      const orderResponse = await request("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          promoCode: appliedPromo?.code,
          shippingAddress,
        }),
        timeoutMs: PAYMENT_TIMEOUT_MS,
      });

      if (!orderResponse.ok) {
        const err = await orderResponse.json().catch(() => ({}));
        throw new Error(err.error || t("cart.summary.messages.recordOrderError"));
      }

      const waLink = `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(buildWhatsAppOrderMessage())}`;

      void clearCart();
      resetCheckout();
      markOrderDataStale();

      // When WhatsApp opens as an app this page stays alive, so move on once the customer returns.
      const handleReturn = () => {
        if (document.visibilityState !== "visible") return;
        document.removeEventListener("visibilitychange", handleReturn);
        router.replace(ROUTES.ACCOUNT.ORDERS);
      };
      document.addEventListener("visibilitychange", handleReturn);

      // Same tab: a new tab opened after the request above is often blocked as a popup.
      window.location.assign(waLink);
    } catch (error: any) {
      console.error("WhatsApp fallback error:", error);
      toast.error(error.message || t("cart.summary.messages.orderError"));
      setProcessingStage(null);
    }
  };

  // Prices are GST-inclusive: total = (subtotal - discount) + shipping
  const discountValue = getDiscountAmount();
  const netAmount = subtotal - discountValue;

  const shippingCost = netAmount > 0 && netAmount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;

  const total = netAmount + shippingCost;

  const totalBlock = (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-foreground">{t("cart.summary.total")}</p>
        <p className="text-xs text-muted-foreground">
          {shippingCost === 0 ? t("cart.summary.freeShippingTaxes") : t("cart.summary.taxesIncluded")}
        </p>
      </div>
      <p className="text-lg font-bold text-foreground">₹{total.toLocaleString("en-IN")}</p>
    </div>
  );

  return (
    <div className={cn(
      "p-6 md:p-8 rounded-xl space-y-6 md:space-y-8 border",
      "bg-secondary/30 border-border/10 shadow-luxury",
      variant === "cart" && "sticky top-32"
    )}>
      {variant === "checkout" && (
        <div className="space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-heading text-2xl">{t("cart.summary.yourOrder")}</h2>
            <Link href={ROUTES.SHOPPING_BAG} className="text-xs text-primary underline underline-offset-4 hover:opacity-70">
              {t("cart.summary.editBag")}
            </Link>
          </div>
          {items.map((item) => (
            <div key={cartLineKey(item.id, item.color)} className="flex gap-4 items-center">
              <ImageLightbox
                src={item.image}
                alt={item.name}
                width={96}
                className="w-12 h-16 bg-muted rounded-sm shrink-0 overflow-hidden"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-heading truncate">{item.name}</p>
                {item.color && (
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{item.color}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  {t("cart.summary.qty", { count: item.quantity })}
                </p>
                <p className="text-xs text-muted-foreground">{t("cart.summary.unitPrice", { amount: item.price.toLocaleString("en-IN") })}</p>
              </div>
              <p className="text-sm font-medium shrink-0">₹{(item.price * item.quantity).toLocaleString("en-IN")}</p>
            </div>
          ))}
        </div>
      )}

      {variant === "cart" ? (
      <div className="space-y-4">
        <div className="flex justify-between text-sm uppercase tracking-widest">
          <span className="text-muted-foreground">{t("common.subtotal")}</span>
          <span className="font-medium">₹{subtotal.toLocaleString("en-IN")}</span>
        </div>

        {appliedPromo && (
          <div className="flex justify-between text-sm uppercase tracking-widest text-primary animate-in fade-in slide-in-from-right-4 duration-500">
            <span className="flex items-center gap-2">
              {appliedPromo.code}
              <button onClick={removePromo} className="hover:text-destructive transition-colors">
                <X className="w-3 h-3" />
              </button>
            </span>
            <span className="font-bold">-₹{discountValue.toLocaleString("en-IN")}</span>
          </div>
        )}

        <div className="flex justify-between text-sm uppercase tracking-widest">
          <span className="text-muted-foreground">{t("common.shipping")}</span>
          {shippingCost === 0 ? (
            <span className="text-primary font-bold">{t("common.free")}</span>
          ) : (
            <span className="font-medium">₹{shippingCost.toLocaleString()}</span>
          )}
        </div>

        <Separator className="bg-border/50" />
        {totalBlock}
      </div>
      ) : (
      <div className="space-y-3 border-t border-border/50 pt-5">
        {appliedPromo && (
          <div className="flex justify-between text-sm text-primary">
            <span>{appliedPromo.code}</span>
            <span className="font-bold">-₹{discountValue.toLocaleString("en-IN")}</span>
          </div>
        )}
        {shippingCost > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{t("common.shipping")}</span>
            <span>₹{shippingCost.toLocaleString("en-IN")}</span>
          </div>
        )}
        {totalBlock}
      </div>
      )}

      {/* Coupon Section - Cart and Checkout */}
      {(variant === "cart" || (variant === "checkout" && !appliedPromo)) && (
        <div className="rounded-lg bg-section-tint border-t border-border/20 mb-3! md:mb-4!">
          <button
            type="button"
            onClick={() => setPromoOpen((o) => !o)}
            aria-expanded={promoOpen}
            className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-spaced-bold text-muted-foreground hover:text-foreground transition-colors"
          >
            <span className="flex items-center gap-2">
              <TicketPercent className="w-4 h-4 text-primary" />
              {t("cart.summary.addPromoCode")}
            </span>
            <ChevronDown className={cn("w-4 h-4 transition-transform", promoOpen && "rotate-180")} />
          </button>
          {promoOpen && (
          <div className="flex items-center gap-2 px-4 pb-4">
            <Input
              placeholder={t("cart.summary.codePlaceholder")}
              value={appliedPromo ? appliedPromo.code : promoCode}
              onChange={(e) => {
                if (appliedPromo) return;
                setPromoCode(e.target.value.toUpperCase());
                setPromoError("");
              }}
              aria-invalid={!!promoError}
              disabled={!!appliedPromo}
              className="h-9 text-xs tracking-widest bg-background border-none shadow-inner uppercase disabled:opacity-70 disabled:cursor-not-allowed"
              onKeyDown={(e) => !appliedPromo && e.key === "Enter" && handleApplyPromo()}
            />
            {appliedPromo ? (
              <Button
                onClick={removePromo}
                variant="outline"
                className="h-8 px-3 uppercase tracking-widest text-[10px] border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground transition-all duration-500"
              >
                {t("common.remove")}
              </Button>
            ) : (
              <Button
                onClick={handleApplyPromo}
                disabled={isApplying}
                variant="outline"
                className="h-8 px-3 uppercase tracking-widest text-[10px] border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-500"
              >
                {isApplying ? <Loader2 className="w-3 h-3 animate-spin" /> : t("common.apply")}
              </Button>
            )}
          </div>
          )}
          {promoOpen && promoError && <p role="alert" className="px-4 pb-4 -mt-2 text-xs text-destructive">{promoError}</p>}
        </div>
      )}

      <div className="space-y-4">
        {(
          variant === "cart" ? (
            session?.user ? (
              <Link href="/bag/checkout" className="block">
                <Button className="w-full h-12 uppercase tracking-[0.2em] text-xs shadow-xl shadow-primary/20">
                  {t("cart.summary.proceedToCheckout")} <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <Button
                onClick={() => router.push(`${ROUTES.AUTH.LOGIN}?callbackUrl=${encodeURIComponent("/bag/checkout")}`)}
                className="w-full h-12 uppercase tracking-[0.2em] text-xs shadow-xl shadow-primary/20"
              >
                {t("cart.summary.signInToCheckout")} <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            )
          ) : (
            <Button
              onClick={handleFinalize}
              disabled={isFinalizing || items.length === 0}
              className="w-full h-12 uppercase tracking-[0.2em] text-xs shadow-xl shadow-primary/20"
            >
              {isFinalizing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {t("cart.summary.payAmount", { amount: total.toLocaleString("en-IN") })}
            </Button>
          )
        )}

        <p className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground uppercase tracking-widest">
          <Lock className="w-3 h-3" />
          {t("cart.summary.secureCheckout")}
        </p>
      </div>

      {/* Full-screen processing overlay */}
      {processingStage && typeof document !== "undefined" && createPortal(
        <div role="status" className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background/95 backdrop-blur-md">
          <div className="flex flex-col items-center gap-8 max-w-sm text-center px-8">
            {/* Animated ring */}
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 rounded-full border-2 border-primary/20" />
              <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary animate-spin" />
              <div className="absolute inset-2 rounded-full border border-primary/10" />
              <ShieldCheck className="absolute inset-0 m-auto w-7 h-7 text-primary opacity-70" />
            </div>

            <div className="space-y-3">
              <h3 className="text-xl font-heading tracking-widest uppercase">
                {t(`cart.summary.processing.${processingStage}Title`)}
              </h3>
              <p className="text-xs text-muted-foreground uppercase tracking-[0.2em] leading-relaxed">
                {t(`cart.summary.processing.${processingStage}Desc`)}
              </p>
            </div>

            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
                  style={{ animationDelay: `${i * 150}ms` }}
                />
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}

      <ConfirmationDialog
        open={showWhatsAppFallback}
        onOpenChange={setShowWhatsAppFallback}
        onConfirm={handleContinueViaWhatsApp}
        variant="primary"
        title={t("cart.summary.whatsappFallback.title")}
        description={t("cart.summary.whatsappFallback.description")}
        confirmText={t("cart.summary.whatsappFallback.confirm")}
        cancelText={t("common.tryAgain")}
        isLoading={processingStage === "whatsapp"}
      />
    </div>
  );
}

// Placing an order changes the order list and can save a new default address.
const markOrderDataStale = () => {
  useOrderStore.setState({ lastFetchedMyOrders: null });
  useAccountStore.setState({ lastFetched: null });
  useAddressStore.setState({ lastFetched: null });
};

export function CartSummary() {
  return <OrderSummary variant="cart" />;
}
