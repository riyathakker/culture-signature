"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminFilterBar } from "@/components/admin/AdminFilterBar";
import { AdminFilterDropdown } from "@/components/admin/AdminFilterDropdown";
import { AdminTable, Column } from "@/components/admin/AdminTable";
import { DamageReportDialog } from "@/components/admin/DamageReportDialog";
import { TablePagination } from "@/components/admin/TablePagination";
import { DamageStatusBadge } from "@/components/common/DamageStatusBadge";
import { useTranslation } from "@/context/TranslationContext";
import { usePagination } from "@/hooks/usePagination";
import { getErrorMessage } from "@/lib/errors";
import { optimizeImage } from "@/lib/imageUrl";
import { useDamageReportStore } from "@/store/damageReportStore";
import { AdminDamageReport, DamageReportStatus } from "@/types";

const STATUSES: DamageReportStatus[] = ["OPEN", "APPROVED", "REJECTED"];

export default function AdminDamageReports() {
  const { t } = useTranslation();
  const { reports, isLoading, fetchReports } = useDamageReportStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<AdminDamageReport | null>(null);

  useEffect(() => {
    fetchReports(true).catch((error) => toast.error(getErrorMessage(error, t("admin.damageReports.loadError"))));
  }, [fetchReports, t]);

  const query = searchQuery.trim().toLowerCase().replace(/^#/, "");
  const filtered = reports.filter(
    (r) =>
      (!statusFilter || r.status === statusFilter) &&
      [r.product.name, r.user.name, r.user.email, r.orderId].some((v) => v?.toLowerCase().includes(query))
  );

  const { currentPage, pageSize, setCurrentPage, setPageSize, paginatedData, totalItems } =
    usePagination({ data: filtered, totalItems: filtered.length });

  const photo = (r: AdminDamageReport) => r.images.length === 0 ? (
    <span className="w-12 h-12 rounded-sm bg-secondary/30 shrink-0 flex items-center justify-center">
      <ImageOff className="w-4 h-4 text-muted-foreground" />
    </span>
  ) : (
    <img
      src={optimizeImage(r.images[0], 96)}
      alt={t("admin.damageReports.photoAlt", { number: 1 })}
      loading="lazy"
      className="w-12 h-12 rounded-sm object-cover bg-secondary/30 shrink-0"
    />
  );

  const columns: Column<AdminDamageReport>[] = [
    {
      header: t("common.product"),
      render: (r) => (
        <div className="flex items-center gap-3">
          {photo(r)}
          <span className="text-xs font-medium truncate max-w-[160px]">{r.product.name}</span>
        </div>
      ),
    },
    {
      header: t("common.customer"),
      render: (r) => (
        <div>
          <p className="text-xs font-medium">{r.user.name || t("common.anonymous")}</p>
          <p className="text-xs text-muted-foreground">{r.user.email}</p>
        </div>
      ),
    },
    {
      header: t("common.orderId"),
      render: (r) => <span className="font-mono text-xs">#{r.orderId.slice(-8).toUpperCase()}</span>,
    },
    {
      header: t("admin.damageReports.reported"),
      render: (r) => <span className="text-xs text-muted-foreground">{format(new Date(r.createdAt), "dd MMM yyyy, h:mm a")}</span>,
    },
    { header: t("common.status"), render: (r) => <DamageStatusBadge status={r.status} /> },
    {
      header: "",
      className: "text-right",
      render: (r) => (
        <Button variant="outline" size="sm" onClick={() => setSelected(r)}>
          {t("common.view")}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="grid grid-cols-3 gap-4">
        {STATUSES.map((status) => (
          <div key={status} className="bg-background border border-border/50 rounded-sm p-4 space-y-1">
            <p className="text-spaced-bold text-muted-foreground">{t(`damageReport.status.${status}`)}</p>
            <p className="text-2xl font-heading">{reports.filter((r) => r.status === status).length}</p>
          </div>
        ))}
      </div>

      <AdminFilterBar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder={t("admin.damageReports.searchPlaceholder")}
      >
        <AdminFilterDropdown
          label={t("common.status")}
          selectedValue={statusFilter}
          options={STATUSES.map((value) => ({ value, label: t(`damageReport.status.${value}`) }))}
          onSelect={setStatusFilter}
        />
      </AdminFilterBar>

      <AdminTable
        columns={columns}
        data={paginatedData}
        isLoading={isLoading}
        emptyMessage={t("admin.damageReports.empty")}
        rowKey={(r) => r.id}
        onRowClick={setSelected}
        mobileCard={(r) => (
          <button
            type="button"
            onClick={() => setSelected(r)}
            className="w-full text-left bg-background border border-border/50 rounded-sm p-4 flex items-center gap-3"
          >
            {photo(r)}
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold truncate">{r.product.name}</span>
              <span className="block text-xs text-muted-foreground truncate">{r.user.name || t("common.anonymous")}</span>
              <span className="block text-xs text-muted-foreground">{format(new Date(r.createdAt), "dd MMM yyyy")}</span>
            </span>
            <DamageStatusBadge status={r.status} />
          </button>
        )}
      />

      <TablePagination
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={totalItems}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />

      {selected && <DamageReportDialog key={selected.id} report={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
