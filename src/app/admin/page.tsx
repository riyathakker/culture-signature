"use client";

import { StatCard } from "@/components/admin/StatCard";
import {
  IndianRupee,
  ShoppingBag,
  Users,
  ArrowUpRight,
  Package,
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
import {cn} from "@/lib/utils"
import { useAdminStore } from "@/store/adminStore";
import { Button } from "@/components/ui/button";
import { CommonLoader } from "@/components/common/Loader";
import { WaitlistLaunch } from "@/components/admin/WaitlistLaunch";

import { useTranslation } from "@/context/TranslationContext";
export default function AdminOverview() {
  const { t } = useTranslation();
  const { overview: data, isLoading, fetchOverview } = useAdminStore();

  useEffect(() => {
    fetchOverview();
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (isLoading && !data) {
    return (
      <CommonLoader />
    );
  }

  if (!data) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4 text-center">
        <p className="muted-italic">{t("admin.overview.failedLoad")}</p>
        <Button onClick={() => fetchOverview()} variant="outline" className="uppercase tracking-widest text-[10px] font-bold">
          {t("common.tryAgain")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
        <StatCard label={t("admin.overview.totalRevenue")} value={formatPrice(data.revenue)} icon={IndianRupee} />
        <StatCard label={t("admin.overview.activeOrders")} value={data.activeOrders.toString()} icon={ShoppingBag} />
        <StatCard label={t("admin.overview.totalCustomers")} value={data.customers.toString()} icon={Users} />
        <StatCard label={t("common.lowStock")} value={data.lowStockProducts.length.toString()} icon={Package} />
      </div>

      <WaitlistLaunch />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-end">
            <h3 className="text-[10px] uppercase tracking-[0.3em] font-bold">{t("admin.overview.priorityOrders")}</h3>
            <Link href="/admin/orders" className="text-spaced-bold text-primary hover:opacity-70">{t("common.viewAll")}</Link>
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
                    <TableRow key={order.id} className="hover:bg-secondary/5 transition-colors">
                      <TableCell className="font-bold text-xs">#{order.id.slice(-8).toUpperCase()}</TableCell>
                      <TableCell className="text-xs font-serif italic">{order.user?.name || t("common.anonymous")}</TableCell>
                      <TableCell className="text-xs font-bold">{formatPrice(order.totalPrice)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] tracking-widest font-bold h-5 uppercase">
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
          <h3 className="text-[10px] uppercase tracking-[0.3em] font-bold">{t("admin.overview.inventoryAlerts")}</h3>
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
