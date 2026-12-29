"use client";

import {
  Filter,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

import { useCustomerStore } from "@/store/customerStore";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { AdminTable, Column } from "@/components/admin/AdminTable";
import { AdminFilterBar } from "@/components/admin/AdminFilterBar";
import { AdminFilterDropdown } from "@/components/admin/AdminFilterDropdown";
import { TablePagination } from "@/components/admin/TablePagination";
import { usePagination } from "@/hooks/usePagination";

import { useTranslation } from "@/context/TranslationContext";
export default function AdminCustomers() {
  const { t } = useTranslation();
  const { customers, totalCustomers, isLoading, fetchCustomers } = useCustomerStore();
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebouncedValue(searchQuery);
  const [activeRole, setActiveRole] = useState("");

  const {
    currentPage,
    pageSize,
    setCurrentPage,
    setPageSize,
    paginatedData: paginatedCustomers,
    totalItems,
  } = usePagination({
    data: customers,
    totalItems: totalCustomers,
    isServerSide: true,
    dependencies: [debouncedQuery, activeRole],
  });

  useEffect(() => {
    fetchCustomers({
      page: currentPage,
      limit: pageSize,
      query: debouncedQuery,
      role: activeRole,
    });
  }, [currentPage, pageSize, debouncedQuery, activeRole, fetchCustomers]);

  const columns: Column<any>[] = [
    {
      header: t("admin.customers.connoisseur"),
      render: (customer) => (
        <div className="flex items-center gap-4 py-2">
          <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center font-bold text-xs">
            {customer.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col text-left">
            <span className="font-bold text-sm tracking-tight">{customer.name}</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest">{customer.email}</span>
          </div>
        </div>
      ),
    },
    {
      header: t("admin.customers.role"),
      render: (customer) => (
        <Badge 
          variant="outline" 
          className={cn(
            "text-[9px] tracking-widest font-bold h-5 uppercase rounded-none px-2",
            customer.role === "ADMIN" ? "border-primary text-primary bg-primary/5" : "border-muted-foreground/30 text-muted-foreground bg-muted/5"
          )}
        >
          {customer.role}
        </Badge>
      ),
    },
    {
      header: t("admin.customers.joined"),
      className: "text-muted-foreground text-xs",
      render: (customer) => format(new Date(customer.createdAt), "MMM dd, yyyy"),
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">

      <AdminFilterBar 
        searchPlaceholder="Search by name or email..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
      >
        <AdminFilterDropdown 
          label={t("admin.customers.role")}
          icon={Filter}
          options={[
            { label: t("common.admin"), value: "ADMIN" },
            { label: t("common.user"), value: "USER" }
          ]}
          selectedValue={activeRole}
          onSelect={setActiveRole}
          allLabel="All Roles"
        />
      </AdminFilterBar>

      <AdminTable
        columns={columns}
        data={paginatedCustomers}
        isLoading={isLoading}
        emptyMessage={t("admin.customers.empty")}
        rowKey={(c) => c.id}
        mobileCard={(customer) => (
          <div className="bg-background border border-border/50 rounded-sm p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0">
              {customer.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-bold text-sm tracking-tight">{customer.name}</span>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[9px] tracking-widest font-bold h-5 uppercase rounded-none px-2 flex-shrink-0",
                    customer.role === "ADMIN"
                      ? "border-primary text-primary bg-primary/5"
                      : "border-muted-foreground/30 text-muted-foreground bg-muted/5"
                  )}
                >
                  {customer.role}
                </Badge>
              </div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest truncate">{customer.email}</p>
            </div>
          </div>
        )}
      />

      <TablePagination
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
}
