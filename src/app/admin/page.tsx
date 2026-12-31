"use client";
import { formatPrice } from "@/utils/helper";

import { StatCard } from "@/components/admin/StatCard";
import {
  IndianRupee,
  ShoppingBag,
  Users,
  ArrowUpRight,
  Package,
  Plus,
} from "lucide-react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import {cn} from "@/lib/utils"
import { useSettled } from "@/hooks/useSettled";
import { useAdminStore } from "@/store/adminStore";
import { Button, buttonVariants } from "@/components/ui/button";
import { PushToggle } from "@/components/common/PushToggle";
import { AdminOverviewSkeleton } from "@/components/admin/AdminSkeletons";

import { useTranslation } from "@/context/TranslationContext";
export default function AdminOverview() {
  const { t } = useTranslation();
  const router = useRouter();
  const { overview: data, isLoading, fetchOverview } = useAdminStore();

  const settled = useSettled(isLoading);

  useEffect(() => {
    fetchOverview();
  }, []);

  if (!settled && !data) {
    return (
      <AdminOverviewSkeleton />
    );
  }

  if (!data) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4 text-center">
        <p className="muted-italic">{t("admin.overview.failedLoad")}</p>
        <Button onClick={() => fetchOverview()} variant="outline" className="text-sm font-bold">
          {t("common.tryAgain")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-wrap gap-3">
        <Link href={ROUTES.ADMIN.PRODUCTS_NEW} className={cn(buttonVariants(), "h-12 gap-2 px-6 text-base")}>
          <Plus className="h-5 w-5" /> {t("admin.products.newProduct")}
        </Link>
        <PushToggle topic="orders" label={t("push.orders.label")} onLabel={t("push.orders.onLabel")} className="h-12 px-6 text-base" />
      </div>

      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
        <StatCard label={t("admin.overview.totalRevenue")} value={formatPrice(data.revenue)} icon={IndianRupee} />
        <StatCard label={t("admin.overview.activeOrders")} value={data.activeOrders.toString()} icon={ShoppingBag} />
        <StatCard label={t("admin.overview.totalCustomers")} value={data.customers.toString()} icon={Users} />
        <StatCard label={t("common.lowStock")} value={data.lowStockProducts.length.toString()} icon={Package} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-end">
            <h3 className="font-heading text-xl">{t("admin.overview.priorityOrders")}</h3>
            <Link href={ROUTES.ADMIN.ORDERS} className="text-spaced-bold text-primary hover:opacity-70">{t("common.viewAll")}</Link>
          </div>
          <div className="bg-background border border-border/50 rounded-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/20">
                <TableRow>
                  <TableHead className="text-spaced-bold h-12">{t("common.id")}</TableHead>
                  <TableHead className="text-spaced-bold h-12">{t("common.customer")}</TableHead>
                  <TableHead className="text-spaced-bold h-12">{t("common.total")}</TableHead>
                  <TableHead className="text-spaced-bold h-12">{t("common.status")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-xs text-muted-foreground italic">{t("admin.overview.noRecentOrders")}</TableCell>
                  </TableRow>
                ) : (
                  data.recentOrders.map((order: any) => (
                    <TableRow key={order.id} onClick={() => router.push(ROUTES.ADMIN.ORDERS)} className="cursor-pointer hover:bg-secondary/5 transition-colors">
                      <TableCell className="font-bold text-sm">#{order.id.slice(-8).toUpperCase()}</TableCell>
                      <TableCell className="text-sm">{order.user?.name || t("common.anonymous")}</TableCell>
                      <TableCell className="text-sm font-bold">{formatPrice(order.totalPrice)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="h-6 text-xs font-medium">
                          {order.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Inventory Alerts */}
        <div className="space-y-4">
          <h3 className="font-heading text-xl">{t("admin.overview.inventoryAlerts")}</h3>
          <div className="space-y-4">
            {data.lowStockProducts.length === 0 ? (
              <div className="text-center py-6 md:py-8 border border-dashed border-border/50 rounded-sm">
                <p className="text-spaced-bold text-muted-foreground">{t("admin.overview.inventorySecured")}</p>
              </div>
            ) : (
              data.lowStockProducts.map((product: any) => {
                const isOutOfStock = product.stock === 0;
                return (
                  <Link 
                    key={product.id}
                    href={`/admin/products/${product.id}`}
                    className="bg-background border border-border/50 p-4 rounded-sm flex items-center gap-4 hover:bg-secondary/5 transition-colors group"
                  >
                    <div className={cn(
                      "w-10 h-10 flex items-center justify-center rounded-sm",
                      isOutOfStock ? "bg-destructive/10 text-destructive" : "bg-amber-500/10 text-amber-500"
                    )}>
                      <Package className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-spaced-bold truncate">{product.name}</p>
                      <p className="text-xs muted-italic">
                        {isOutOfStock ? t("common.outOfStock") : t("admin.overview.lowStockUnits", { count: product.stock })}
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
