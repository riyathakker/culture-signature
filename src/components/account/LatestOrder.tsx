"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductImage } from "@/components/common/ProductImage";
import { SectionHeader } from "@/components/common/SectionHeader";
import { OrderTracker } from "@/components/account/OrderTracker";
import { ROUTES } from "@/constants/routes";
import { useTranslation } from "@/context/TranslationContext";
import { cn } from "@/lib/utils";
import { useOrderStore } from "@/store/orderStore";

const MAX_PHOTOS = 2;

export function LatestOrder() {
  const { t } = useTranslation();
  const { myOrders, myOrdersLoading, lastFetchedMyOrders, fetchMyOrders } = useOrderStore();

  useEffect(() => {
    fetchMyOrders();
  }, [fetchMyOrders]);

  const order = myOrders[0];
  if (!order && myOrdersLoading) return <Skeleton className="h-72 w-full rounded-xl" />;
  if (!order && !lastFetchedMyOrders) return null;

  if (!order) {
    return (
      <section className="flex items-center justify-between gap-6 rounded-xl border border-border/60 p-6">
        <div>
          <h3 className="font-heading text-xl">{t("account.orders.emptyTitle")}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{t("account.overview.noOrders")}</p>
        </div>
        <Link href={ROUTES.COLLECTIONS} className={cn(buttonVariants(), "h-10 shrink-0 px-6")}>
          {t("account.common.discoverCollection")}
        </Link>
      </section>
    );
  }

  const items = order.items ?? [];
  const names = items.map((item) => item.product?.name).filter(Boolean).join(", ");

  return (
    <section className="rounded-xl border border-border/60 p-6">
      <div className="flex items-center justify-between gap-4">
        <SectionHeader className="mb-0 md:mb-0">{t("account.overview.latestOrder")}</SectionHeader>
        <Link href={ROUTES.ACCOUNT.ORDERS} className="text-sm text-primary hover:underline">
          {t("account.overview.viewAllOrders")}
        </Link>
      </div>

      <div className="mt-5 flex items-center gap-5">
        <div className="flex shrink-0 gap-2">
          {items.slice(0, MAX_PHOTOS).map((item) => (
            <div key={item.id} className="relative h-20 w-16 overflow-hidden rounded-md bg-secondary">
              <ProductImage src={item.product?.images?.[0]} alt={item.product?.name ?? ""} width={160} sizes="64px" className="object-cover" />
            </div>
          ))}
          {items.length > MAX_PHOTOS && (
            <div className="flex h-20 w-10 items-center justify-center rounded-md bg-secondary text-sm font-medium">
              +{items.length - MAX_PHOTOS}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-lg">{names}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            #{order.id.slice(-8).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </p>
          <p className="mt-1 font-medium">₹{order.totalPrice.toLocaleString("en-IN")}</p>
        </div>
        <Link href={`${ROUTES.ACCOUNT.ORDERS}/${order.id}`} className={cn(buttonVariants({ variant: "outline" }), "h-10 shrink-0 gap-2 border-primary/40 px-4 text-primary")}>
          {t("account.overview.viewOrder")} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-4 border-t border-border/60 pt-2">
        <OrderTracker status={order.status} createdAt={order.createdAt} deliveredAt={order.deliveredAt} />
      </div>
    </section>
  );
}
