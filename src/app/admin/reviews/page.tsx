"use client";

import { useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { ImageLightbox } from "@/components/common/ImageLightbox";
import { AdminTable, Column } from "@/components/admin/AdminTable";
import { AdminFilterBar } from "@/components/admin/AdminFilterBar";
import { AdminFilterDropdown } from "@/components/admin/AdminFilterDropdown";
import { TablePagination } from "@/components/admin/TablePagination";
import { usePagination } from "@/hooks/usePagination";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { optimizeImage } from "@/lib/imageUrl";

import { useTranslation } from "@/context/TranslationContext";
function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={cn(
            "w-3 h-3",
            s <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"
          )}
        />
      ))}
    </div>
  );
}

export default function AdminReviews() {
  const { t } = useTranslation();
  const [reviews, setReviews] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const fetchReviews = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/reviews");
      const data = await res.json();
      setReviews(Array.isArray(data) ? data : []);
    } catch {
      toast.error(t("admin.reviews.loadError"));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchReviews(); }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteTarget }),
      });
      if (!res.ok) throw new Error();
      setReviews((prev) => prev.filter((r) => r.id !== deleteTarget));
      toast.success(t("admin.reviews.removed"));
    } catch {
      toast.error(t("admin.reviews.removeError"));
    } finally {
      setDeleteTarget(null);
    }
  };

  const filtered = reviews.filter((r) => {
    const matchSearch =
      !searchQuery ||
      r.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.product?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.comment?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchRating = !ratingFilter || r.rating === Number(ratingFilter);
    return matchSearch && matchRating;
  });

  const { currentPage, pageSize, setCurrentPage, setPageSize, paginatedData, totalItems } =
    usePagination({ data: filtered, totalItems: filtered.length });

  const ratingOptions = [
    { label: "5 Stars", value: "5" },
    { label: "4 Stars", value: "4" },
    { label: "3 Stars", value: "3" },
    { label: "2 Stars", value: "2" },
    { label: "1 Star", value: "1" },
  ];

  const columns: Column<any>[] = [
    {
      accessor: "product",
      header: t("common.product"),
      render: (r) => (
        <div className="flex items-center gap-3">
          {r.product?.images?.[0] ? (
            <ImageLightbox
              src={r.product.images[0]}
              alt={r.product.name}
              images={r.product.images}
              className="w-9 h-9 rounded-sm overflow-hidden bg-secondary/30 shrink-0"
              imgClassName="w-full h-full object-cover"
            />
          ) : (
            <div className="w-9 h-9 rounded-sm bg-secondary/30 shrink-0" />
          )}
          <span className="text-xs font-medium truncate max-w-[140px]">{r.product?.name || "-"}</span>
        </div>
      ),
    },
    {
      accessor: "customer",
      header: t("common.customer"),
      render: (r) => (
        <div>
          <p className="text-xs font-medium">{r.user?.name || t("common.anonymous")}</p>
          <p className="text-[10px] text-muted-foreground">{r.user?.email || ""}</p>
        </div>
      ),
    },
    {
      accessor: "rating",
      header: t("admin.reviews.rating"),
      render: (r) => (
        <div className="space-y-1">
          <StarRating rating={r.rating} />
          <span className="text-[10px] text-muted-foreground">{r.rating}/5</span>
        </div>
      ),
    },
    {
      accessor: "comment",
      header: t("common.review"),
      render: (r) => (
        <p className="text-xs text-muted-foreground italic max-w-[260px] line-clamp-2">
          {r.comment || <span className="opacity-40">{t("admin.reviews.noComment")}</span>}
        </p>
      ),
    },
    {
      accessor: "date",
      header: t("common.date"),
      render: (r) => (
        <span className="text-xs text-muted-foreground">
          {format(new Date(r.createdAt), "dd MMM yyyy")}
        </span>
      ),
    },
    {
      header: "",
      className: "text-right",
      render: (r) => (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          title={t("admin.reviews.remove")}
          onClick={() => setDeleteTarget(r.id)}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      ),
    },
  ];

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : "-";

  return (
    <div className="space-y-8 animate-in fade-in duration-700">

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: t("admin.reviews.total"), value: reviews.length },
          { label: t("admin.reviews.avgRating"), value: avgRating },
          { label: t("admin.reviews.fiveStar"), value: reviews.filter((r) => r.rating === 5).length },
        ].map((s) => (
          <div key={s.label} className="bg-background border border-border/50 rounded-sm p-4 space-y-1">
            <p className="text-spaced-bold text-muted-foreground">{s.label}</p>
            <p className="text-2xl font-heading">{s.value}</p>
          </div>
        ))}</div>

      <AdminFilterBar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search by product, customer, or review..."
      >
        <AdminFilterDropdown
          label={t("admin.reviews.rating")}
          selectedValue={ratingFilter}
          options={ratingOptions}
          onSelect={setRatingFilter}
        />
      </AdminFilterBar>

      <AdminTable
        columns={columns}
        data={paginatedData}
        isLoading={isLoading}
        emptyMessage={t("admin.reviews.empty")}
        rowKey={(r) => r.id}
        mobileCard={(r) => (
          <div className="bg-background border border-border/50 rounded-sm p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-sm overflow-hidden bg-secondary/30 shrink-0">
                  {r.product?.images?.[0] && (
                    <img src={optimizeImage(r.product.images[0], 80)} alt={r.product.name} loading="lazy" className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{r.product?.name || "-"}</p>
                  <p className="text-[10px] text-muted-foreground">{r.user?.name || t("common.anonymous")}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <StarRating rating={r.rating} />
              </div>
            </div>

            {r.comment && (
              <p className="text-xs text-muted-foreground italic border-l-2 border-border pl-3 line-clamp-3">
                "{r.comment}"
              </p>
            )}

            <div className="flex items-center justify-between text-[10px] text-muted-foreground">
              <span className="uppercase tracking-widest">{format(new Date(r.createdAt), "dd MMM yyyy")}</span>
              <Badge variant="outline" className="text-[9px] font-bold h-4 px-1.5">
                {r.rating} / 5
              </Badge>
            </div>
          </div>
        )}
      />

      <TablePagination
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={totalItems}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />

      <ConfirmationDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={t("admin.reviews.remove")}
        description={t("admin.reviews.removeDescription")}
        confirmText={t("common.remove")}
        variant="destructive"
      />
    </div>
  );
}
