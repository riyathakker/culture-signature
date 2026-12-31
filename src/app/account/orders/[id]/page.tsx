"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { OrderDetailSkeleton } from "@/components/account/AccountSkeletons";
import { useSettled } from "@/hooks/useSettled";
import { useOrderStore } from "@/store/orderStore";
import { ArrowLeft, Download, MapPin, Calendar, Hash, Star } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { useDamageReportStore } from "@/store/damageReportStore";
import { DamageReportModal } from "@/components/account/DamageReportModal";
import { ErrorScreen } from "@/components/common/ErrorScreen";
import { DamageStatusBadge } from "@/components/common/DamageStatusBadge";
import { getDamageDeadline, isDamageWindowOpen } from "@/lib/damageWindow";
import { ImageLightbox } from "@/components/common/ImageLightbox";
import { ReviewModal } from "@/components/account/ReviewModal";
import { ParcelAnswer } from "@/components/account/ParcelAnswer";
import { OrderTracker } from "@/components/account/OrderTracker";
import { useTranslation } from "@/context/TranslationContext";

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const full = rating >= star;
        const half = !full && rating >= star - 0.5;
        return (
          <span key={star} className="relative w-3.5 h-3.5">
            <Star className="w-3.5 h-3.5 text-muted-foreground/40 absolute inset-0" />
            {(full || half) && (
              <span className="absolute inset-0 overflow-hidden" style={{ width: full ? "100%" : "50%" }}>
                <Star className="w-3.5 h-3.5 fill-primary text-primary" />
              </span>
            )}
          </span>
        );
      })}
      <span className="ml-1 text-[11px] font-bold text-primary tabular-nums">{rating.toFixed(1)}</span>
    </div>
  );
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const { status } = useSession();
  const router = useRouter();
  const { myOrders, myOrdersLoading, lastFetchedMyOrders, fetchMyOrders } = useOrderStore();
  const { myReports, fetchMyReports } = useDamageReportStore();
  const settled = useSettled(myOrdersLoading || status !== "authenticated");
  const { t } = useTranslation();

  useEffect(() => {
    if (status === "unauthenticated") { router.push(ROUTES.HOME); return; }
    if (status === "authenticated") fetchMyOrders();
  }, [status]);

  const order = myOrders.find((o) => o.id === id);
  const isDelivered = order?.status === "DELIVERED";

  useEffect(() => {
    if (isDelivered) fetchMyReports();
  }, [isDelivered, fetchMyReports]);

  if (!settled && !order) return <OrderDetailSkeleton />;
  if (!order && !lastFetchedMyOrders) return <ErrorScreen reset={() => fetchMyOrders(true)} />;

  if (!order) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="font-heading text-2xl">{t("account.orders.notFound")}</p>
        <Link href={ROUTES.ACCOUNT.ORDERS} className="text-primary text-sm uppercase tracking-widest underline">
          {t("account.orders.backToOrders")}
        </Link>
      </div>
    );
  }

  const subtotal = order.items?.reduce((acc: number, item: any) => acc + item.price * item.quantity, 0) || 0;
  const discount = (order as any).discountAmount || 0;
  const net = subtotal - discount;
  // Uses the stored total, so later shipping changes don't affect old orders.
  const shipping = Math.max(0, Math.round((order.totalPrice - net) * 100) / 100);

  const damageDeadline = getDamageDeadline(order.deliveredAt);
  const canReportDamage = isDelivered && isDamageWindowOpen(order.deliveredAt);

  return (
    <div className="space-y-2 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Back + Header */}
      <div className="space-y-2">
        <Link
          href={ROUTES.ACCOUNT.ORDERS}
          className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] font-bold text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-3 h-3" /> {t("account.orders.allOrders")}
        </Link>

        
      </div>

      {/* Order tracker */}
      <div className="border border-border/40 rounded-sm px-4 py-2 bg-secondary/10">
        <OrderTracker status={order.status} createdAt={order.createdAt} deliveredAt={order.deliveredAt} />
      </div>

      {order.status === "SHIPPED" && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3">
          <p className="text-sm">{order.notReceivedAt ? t("parcel.waiting.short") : t("parcel.title")}</p>
          <ParcelAnswer orderId={order.id} notReceived={!!order.notReceivedAt} />
        </div>
      )}

      {isDelivered && (
        <a href={`/api/orders/${order.id}/invoice`} download className={cn(buttonVariants({ variant: "outline" }), "my-3 h-11 gap-2 px-5 max-sm:w-full")}>
          <Download className="w-4 h-4" /> {t("invoice.download")}
        </a>
      )}

      {/* Meta info */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-secondary/20 rounded-sm p-4 space-y-1 border border-border/30">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
            <Hash className="w-3 h-3" /> {t("common.orderId")}
          </div>
          <p className="font-mono text-sm font-bold">#{(order.id as string).slice(-8).toUpperCase()}</p>
        </div>
        <div className="bg-secondary/20 rounded-sm p-4 space-y-1 border border-border/30">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
            <Calendar className="w-3 h-3" /> {t("account.orders.placedOn")}
          </div>
          <p className="text-sm font-medium">
            {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
      </div>

      {/* Items */}
      <div className="space-y-4 mb-6">
        <h3 className="text-lg font-heading">{t("account.orders.yourItems", { count: order.items?.length ?? 0 })}</h3>
        <div className="space-y-3">
          {order.items?.map((item: any) => {
            const review = (order as any).reviews?.find((r: any) => r.productId === item.product?.id);
            const report = myReports.find((r) => r.orderId === order.id && r.productId === item.productId);
            const details = (
              <>
                <p className="font-heading text-base leading-tight">{item.product?.name}</p>
                {item.color && (
                  <p className="text-[11px] uppercase tracking-widest text-muted-foreground">{item.color}</p>
                )}
                <p className="text-[11px] uppercase tracking-widest text-muted-foreground font-bold">
                  {t("account.orders.qty")} {item.quantity} × ₹{item.price.toLocaleString("en-IN")}
                </p>
                <p className="font-bold text-sm">₹{(item.price * item.quantity).toLocaleString("en-IN")}</p>
              </>
            );
            return (
            <div key={item.id} className="flex flex-wrap sm:flex-nowrap items-start gap-4 p-4 bg-background border border-border/40 rounded-sm">
              <ImageLightbox
                src={item.product?.images?.[0]}
                alt={item.product?.name}
                images={item.product?.images}
                width={128}
                className="w-16 h-20 rounded-sm overflow-hidden bg-secondary/30 shrink-0"
              />
              <div className="flex-1 min-w-0 space-y-1">
                {item.product && !item.product.isDeleted ? (
                  <Link href={`/product/${item.productId}`} className="block space-y-1 hover:text-primary transition-colors">
                    {details}
                  </Link>
                ) : details}
                {report && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs text-muted-foreground">{t("damageReport.yourReport")}</span>
                    <DamageStatusBadge status={report.status} />
                    {report.status === "APPROVED" && (
                      <p className="basis-full text-xs text-muted-foreground">{t("damageReport.dispatchNote")}</p>
                    )}
                  </div>
                )}
                {review && (
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{t("account.orders.yourReview")}</span>
                      <StarRow rating={review.rating} />
                    </div>
                    {review.comment && (
                      <p className="text-sm text-muted-foreground italic leading-snug">“{review.comment}”</p>
                    )}
                  </div>
                )}
              </div>
              <div className="flex basis-full gap-2 empty:hidden *:flex-1 max-sm:*:px-2 sm:basis-auto sm:flex-col sm:items-end sm:shrink-0 sm:*:flex-none">
                {order.status === "DELIVERED" && !review && (
                  <ReviewModal
                    productId={item.product?.id}
                    productName={item.product?.name}
                    orderId={order.id as string}
                    onSuccess={() => fetchMyOrders(true)}
                  />
                )}
                {canReportDamage && damageDeadline && (!report || report.status === "REJECTED") && (
                  <DamageReportModal
                    orderId={order.id}
                    productId={item.productId}
                    productName={item.product?.name}
                    deadline={damageDeadline}
                  />
                )}
              </div>
            </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Price Breakdown */}
        <div className="space-y-4">
          <h3 className="text-lg font-heading">{t("account.orders.priceBreakdown")}</h3>
          <div className="bg-secondary/20 rounded-sm p-6 border border-border/30 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground uppercase tracking-widest text-[11px] font-bold">{t("common.subtotal")}</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm text-primary">
                <span className="uppercase tracking-widest text-[11px] font-bold">
                  {t("common.discount")} {(order as any).promoCode ? `(${(order as any).promoCode})` : ""}
                </span>
                <span className="font-bold">-₹{discount.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground uppercase tracking-widest text-[11px] font-bold">{t("common.shipping")}</span>
              {shipping === 0 ? (
                <span className="text-primary font-bold text-[11px] uppercase tracking-widest">{t("common.free")}</span>
              ) : (
                <span>₹{shipping}</span>
              )}
            </div>
            <Separator className="bg-border/40" />
            <div className="flex justify-between font-heading text-lg text-primary">
              <span>{t("common.total")}</span>
              <span>₹{order.totalPrice.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>

        {/* Shipping Address */}
        {(order as any).street && (
          <div className="space-y-4">
            <h3 className="text-lg font-heading">{t("account.orders.shippingAddress")}</h3>
            <div className="bg-secondary/20 rounded-sm p-6 border border-border/30 space-y-2">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-primary/60 mt-0.5 shrink-0" />
                <div className="space-y-0.5 text-sm">
                  <p className="font-medium">{(order as any).customerName}</p>
                  <p className="text-muted-foreground">{(order as any).street}</p>
                  <p className="text-muted-foreground">
                    {[(order as any).city, (order as any).state, (order as any).zipCode].filter(Boolean).join(", ")}
                  </p>
                  <p className="text-muted-foreground">{(order as any).country}</p>
                  {(order as any).phone && (
                    <p className="text-muted-foreground pt-1">{(order as any).phone}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
