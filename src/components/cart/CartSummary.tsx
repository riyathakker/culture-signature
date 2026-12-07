"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useCartStore, cartLineKey } from "@/store/cartStore";
import { useCheckoutStore } from "@/store/checkoutStore";
import { useAuthStore } from "@/store/authStore";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { Truck, ShieldCheck, ArrowRight, X, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { redirect, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslation } from "@/context/TranslationContext";
import { ROUTES } from "@/constants/routes";
import { optimizeImage } from "@/lib/imageUrl";

const RAZORPAY_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

// Inject the Razorpay checkout script once and resolve when it's ready.
function loadRazorpayScript(): Promise<void> {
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

// --- WhatsApp fallback -------------------------------------------------------
// If the Razorpay payment fails or is cancelled, we offer to place the order
// as PENDING and continue the conversation (and payment) over WhatsApp
// instead of losing the sale outright.
const WHATSAPP_BUSINESS_NUMBER = "917878904555";

interface OrderSummaryProps {
  variant?: "cart" | "checkout";
}

export function OrderSummary({ variant = "cart" }: OrderSummaryProps) {
  const { t } = useTranslation();
  const { items, appliedPromo, setAppliedPromo, getDiscountAmount, clearCart } = useCartStore();
  const { shippingAddress, resetCheckout } = useCheckoutStore();
  const { openModal } = useAuthStore();
  const router = useRouter();
  const [promoCode, setPromoCode] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [processingStage, setProcessingStage] = useState<"verifying" | "recording" | null>(null);
  const [showWhatsAppFallback, setShowWhatsAppFallback] = useState(false);
  const [isWhatsAppFallbackLoading, setIsWhatsAppFallbackLoading] = useState(false);
  const { data: session } = useSession();
  const isAdmin = session?.user && (session.user as any).role === "ADMIN";

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  if (subtotal <= 0) {
    redirect(ROUTES.SHOPPING_BAG);
  }
  const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      toast.error(t("cart.summary.messages.invalidCode"));
      return;
    }

    setIsApplying(true);
    try {
      const response = await fetch(`/api/promos/${promoCode.toUpperCase()}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || t("cart.summary.messages.invalidOrExpiredCode"));
      }

      setAppliedPromo(data);
      toast.success(t("cart.summary.messages.codeApplied", { code: promoCode.toUpperCase() }));
      setPromoCode("");
    } catch (error: any) {
      toast.error(error.message || t("cart.summary.messages.invalidOrExpiredCode"));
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
      `${idx + 1}. ${item.name}${item.color ? ` (${item.color})` : ""} x${item.quantity} — ₹${(item.price * item.quantity).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
    );
    return [
      "Hi Culture Signature! ✨ I'd like to place the following order:",
      "",
      ...lines,
      "",
      `Grand Total: ₹${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      "",
      `Shipping Details: ${shippingAddress.firstName} ${shippingAddress.lastName}, ${shippingAddress.street}, ${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zipCode}`,
      `Phone: ${shippingAddress.phone}`,
      "",
      "Could you help me complete the payment and confirm this order?",
    ].join("\n");
  };

  const handleFinalize = async () => {
    if (!shippingAddress.firstName || !shippingAddress.lastName || !shippingAddress.street || !shippingAddress.state || !shippingAddress.city || !shippingAddress.zipCode || !shippingAddress.phone) {
      toast.error(t("cart.summary.messages.completeShipping"));
      return;
    }

    setIsFinalizing(true);
    try {
      const orderResponse = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          promoCode: appliedPromo?.code,
          customerName: `${shippingAddress.firstName} ${shippingAddress.lastName}`,
          customerEmail: session?.user?.email || "guest@culturesignature.com",
          customerPhone: shippingAddress.phone,
        }),
      });

      if (!orderResponse.ok) {
        const err = await orderResponse.json().catch(() => ({}));
        throw new Error(err.error || t("cart.summary.messages.paymentOrderError"));
      }

      const { razorpay_order_id, amount, currency, key_id } = await orderResponse.json();

      await loadRazorpayScript();

      const payment = await new Promise<RazorpayCheckoutResponse>((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: key_id,
          order_id: razorpay_order_id,
          amount,
          currency,
          name: "Culture Signature",
          description: t("cart.summary.title"),
          prefill: {
            name: `${shippingAddress.firstName} ${shippingAddress.lastName}`,
            email: session?.user?.email || "",
            contact: shippingAddress.phone,
          },
          theme: { color: "#95473D" },
          handler: (response) => resolve(response),
          modal: {
            ondismiss: () => reject(new Error(t("cart.summary.messages.paymentFailed"))),
          },
        });
        rzp.on("payment.failed", (resp: any) =>
          reject(new Error(resp?.error?.description || t("cart.summary.messages.paymentFailed")))
        );
        rzp.open();
      });

      setProcessingStage("recording");

      const finalizeResponse = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          promoCode: appliedPromo?.code,
          shippingAddress,
          razorpay_order_id: payment.razorpay_order_id,
          razorpay_payment_id: payment.razorpay_payment_id,
          razorpay_signature: payment.razorpay_signature,
        }),
      });

      if (!finalizeResponse.ok) {
        const errData = await finalizeResponse.json().catch(() => ({}));
        throw new Error(errData.error || t("cart.summary.messages.recordOrderError"));
      }

      const order = await finalizeResponse.json();

      await clearCart();
      resetCheckout();
      router.refresh();
      router.push(`/bag/checkout/success?id=${order.id}`);
    } catch (error: any) {
      console.error("Finalize error:", error);
      toast.error(error.message || t("cart.summary.messages.orderError"));
      setShowWhatsAppFallback(true);
    } finally {
      setProcessingStage(null);
      setIsFinalizing(false);
    }
  };

  const handleContinueViaWhatsApp = async () => {
    setIsWhatsAppFallbackLoading(true);
    try {
      const orderResponse = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          promoCode: appliedPromo?.code,
          shippingAddress,
        }),
      });

      if (!orderResponse.ok) {
        const err = await orderResponse.json().catch(() => ({}));
        throw new Error(err.error || t("cart.summary.messages.recordOrderError"));
      }

      const waLink = `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(buildWhatsAppOrderMessage())}`;
      window.open(waLink, "_blank", "noopener,noreferrer");

      await clearCart();
      resetCheckout();
    } catch (error: any) {
      console.error("WhatsApp fallback error:", error);
      toast.error(error.message || t("cart.summary.messages.orderError"));
    } finally {
      setIsWhatsAppFallbackLoading(false);
    }
  };

  // Prices are GST-inclusive: total = (subtotal - discount) + shipping
  const discountValue = getDiscountAmount();
  const netAmount = subtotal - discountValue;

  const shippingThreshold = 2000;
  const shippingCost = (netAmount > 0 && netAmount >= shippingThreshold) ? 0 : 100;

  const total = netAmount + shippingCost;

  return (
    <div className="bg-secondary/30 p-6 md:p-8 rounded-lg space-y-6 md:space-y-8 sticky top-32 border border-border/10 shadow-luxury">
      <h3 className="text-2xl font-heading">
        {variant === "checkout" ? t("cart.summary.reviewTitle") : t("cart.summary.title")}
      </h3>

      {variant === "checkout" && (
        <div className="space-y-4 max-h-60 overflow-y-auto pr-2 no-scrollbar">
          {items.map((item) => (
            <div key={cartLineKey(item.id, item.color)} className="flex gap-4 items-center">
              <div className="w-12 h-16 bg-muted rounded-sm relative flex-shrink-0 overflow-hidden">
                <img src={optimizeImage(item.image, 96)} alt={item.name} loading="lazy" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-luxury-gradient opacity-10" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-heading truncate">{item.name}</p>
                {item.color && (
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{item.color}</p>
                )}
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
                  {t("cart.summary.qty", { count: item.quantity })}
                </p>
              </div>
              <p className="text-sm font-medium">₹{(item.price * item.quantity).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            </div>
          ))}
          <Separator className="bg-border/50" />
        </div>
      )}

      <div className="space-y-4">
        <div className="flex justify-between text-sm uppercase tracking-widest">
          <span className="text-muted-foreground">{t("cart.summary.subtotal")}</span>
          <span className="font-medium">₹{subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>

        {appliedPromo && (
          <div className="flex justify-between text-sm uppercase tracking-widest text-primary animate-in fade-in slide-in-from-right-4 duration-500">
            <span className="flex items-center gap-2">
              {appliedPromo.code}
              {variant === "cart" && (
                <button onClick={removePromo} className="hover:text-destructive transition-colors">
                  <X className="w-3 h-3" />
                </button>
              )}
            </span>
            <span className="font-bold">-₹{discountValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
        )}

        <div className="flex justify-between text-sm uppercase tracking-widest">
          <span className="text-muted-foreground">{t("cart.summary.shipping")}</span>
          {shippingCost === 0 ? (
            <span className="text-primary font-bold">{t("cart.summary.shippingComplimentary")}</span>
          ) : (
            <span className="font-medium">₹{shippingCost.toLocaleString()}</span>
          )}
        </div>

        <Separator className="bg-border/50" />
        <div className="flex justify-between text-xl font-heading text-primary">
          <span>{variant === "checkout" ? t("cart.summary.finalTotal") : t("cart.summary.total")}</span>
          <span>₹{total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
      </div>

      {/* Coupon Section - Cart and Checkout */}
      {(variant === "cart" || (variant === "checkout" && !appliedPromo)) && (
        <div className="space-y-3 pt-4 border-t border-border/20">
          <p className="text-spaced-bold text-muted-foreground">{t("cart.summary.promotionalCode")}</p>
          <div className="flex gap-2">
            <Input
              placeholder={t("cart.summary.codePlaceholder")}
              value={appliedPromo ? appliedPromo.code : promoCode}
              onChange={(e) => !appliedPromo && setPromoCode(e.target.value.toUpperCase())}
              disabled={!!appliedPromo}
              className="h-11 text-xs tracking-widest bg-background border-none shadow-inner uppercase disabled:opacity-70 disabled:cursor-not-allowed"
              onKeyDown={(e) => !appliedPromo && e.key === "Enter" && handleApplyPromo()}
            />
            {appliedPromo ? (
              <Button
                onClick={removePromo}
                variant="outline"
                className="h-11 px-6 uppercase tracking-widest text-[10px] border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground transition-all duration-500"
              >
                {t("cart.summary.remove")}
              </Button>
            ) : (
              <Button
                onClick={handleApplyPromo}
                disabled={isApplying}
                variant="outline"
                className="h-11 px-6 uppercase tracking-widest text-[10px] border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-500"
              >
                {isApplying ? <Loader2 className="w-3 h-3 animate-spin" /> : t("cart.summary.apply")}
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {!isAdmin ? (
          variant === "cart" ? (
            session?.user ? (
              <Link href="/bag/checkout" className="block">
                <Button className="w-full h-12 uppercase tracking-[0.2em] text-xs shadow-xl shadow-primary/20">
                  {t("cart.summary.proceedToCheckout")} <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <Button
                onClick={() => openModal("/bag/checkout")}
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
              {t("cart.summary.finalizeAcquisition")} <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          )
        ) : (
          <div className="p-4 bg-primary/5 border border-primary/20 rounded-sm text-center">
            <p className="text-spaced-bold text-primary">{t("cart.summary.adminPreview.title")}</p>
            <p className="text-[9px] text-muted-foreground mt-1 uppercase tracking-widest leading-relaxed">
              {t("cart.summary.adminPreview.description")}
            </p>
          </div>
        )}

        {!isAdmin && (
          <p className="text-[10px] text-center text-muted-foreground uppercase tracking-widest leading-relaxed mt-2 px-4">
            {variant === "cart"
              ? t("cart.summary.footerNote", { threshold: shippingThreshold.toLocaleString() })
              : t("cart.summary.footerNoteCheckout")}
          </p>
        )}
      </div>

      {/* Trust Badges */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
        <div className="flex items-center gap-2 text-[9px] uppercase tracking-widest font-bold text-muted-foreground">
          <Truck className="w-4 h-4 text-primary opacity-60" />
          <span>{t("cart.summary.badges.expressDelivery").split(' ').slice(0, 2).join(' ')} <br /> {t("cart.summary.badges.expressDelivery").split(' ').slice(2).join(' ')}</span>
        </div>
        <div className="flex items-center gap-2 text-[9px] uppercase tracking-widest font-bold text-muted-foreground">
          <ShieldCheck className="w-4 h-4 text-primary opacity-60" />
          <span>{t("cart.summary.badges.securePayment").split(' ').slice(0, 1).join(' ')} <br /> {t("cart.summary.badges.securePayment").split(' ').slice(1).join(' ')}</span>
        </div>
      </div>

      {/* Full-screen processing overlay */}
      {processingStage && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background/95 backdrop-blur-md">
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
                {processingStage === "verifying" ? t("cart.summary.processing.verifyingTitle") : t("cart.summary.processing.recordingTitle")}
              </h3>
              <p className="text-xs text-muted-foreground uppercase tracking-[0.2em] leading-relaxed">
                {processingStage === "verifying"
                  ? t("cart.summary.processing.verifyingDesc")
                  : t("cart.summary.processing.recordingDesc")}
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
        cancelText={t("cart.summary.whatsappFallback.cancel")}
        isLoading={isWhatsAppFallbackLoading}
      />
    </div>
  );
}

export function CartSummary() {
  return <OrderSummary variant="cart" />;
}
