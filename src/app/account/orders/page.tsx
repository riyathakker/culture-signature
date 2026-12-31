"use client";

import { useEffect } from "react";
import { ORDER_REFRESH_MS } from "@/constants/constants";
import {
  Table, TableBody, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { OrderRow } from "@/components/account/OrderRow";
import { ROUTES } from "@/constants/routes";
import { useSettled } from "@/hooks/useSettled";
import { useOrderStore } from "@/store/orderStore";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { ErrorScreen } from "@/components/common/ErrorScreen";
import { EmptyState } from "@/components/common/EmptyState";
import { OrdersSkeleton } from "@/components/account/AccountSkeletons";
import { useTranslation } from "@/context/TranslationContext";

export default function OrdersPage() {
  const { status } = useSession();
  const router = useRouter();
  const { myOrders, myOrdersLoading, lastFetchedMyOrders, fetchMyOrders } = useOrderStore();
  const settled = useSettled(myOrdersLoading || status !== "authenticated");
  const { t } = useTranslation();

  useEffect(() => {
    if (status === "unauthenticated") { router.push(ROUTES.HOME); return; }
    if (status !== "authenticated") return;

    fetchMyOrders(true);

    const refreshIfVisible = () => {
      if (document.visibilityState === "visible") fetchMyOrders(true);
    };
    const interval = setInterval(refreshIfVisible, ORDER_REFRESH_MS);
    document.addEventListener("visibilitychange", refreshIfVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshIfVisible);
    };
  }, [status]);

  if (!settled && myOrders.length === 0) {
    return <OrdersSkeleton />;
  }
  if (!lastFetchedMyOrders) return <ErrorScreen reset={() => fetchMyOrders(true)} />;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {myOrders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={t("account.orders.emptyTitle")}
          description={t("account.orders.emptyDescription")}
          action={{ label: t("account.common.discoverCollection"), href: ROUTES.COLLECTIONS }}
          className="py-16"
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden sm:block border rounded-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/20">
                <TableRow>
                  <TableHead className="text-spaced-bold h-14">{t("common.orderId")}</TableHead>
                  <TableHead className="text-spaced-bold h-14">{t("common.date")}</TableHead>
                  <TableHead className="text-spaced-bold h-14">{t("common.status")}</TableHead>
                  <TableHead className="text-spaced-bold h-14 text-right">{t("common.total")}</TableHead>
                  <TableHead className="h-14"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myOrders.map((order) => (
                  <OrderRow key={order.id} order={order} variant="table" />
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <div className="sm:hidden space-y-3">
            {myOrders.map((order) => (
              <OrderRow key={order.id} order={order} variant="card" />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
