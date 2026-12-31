"use client";

import React, { ReactNode } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Skeleton } from "@/components/ui/skeleton";
import { useSettled } from "@/hooks/useSettled";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/context/TranslationContext";
export interface Column<T> {
  header: string;
  accessor?: keyof T;
  render?: (item: T) => ReactNode;
  className?: string;
  headerClassName?: string;
}

interface AdminTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  emptyMessage?: string;
  rowKey: (item: T) => string;
  expandable?: {
    expandedRows: string[];
    renderExpanded: (item: T) => ReactNode;
  };
  mobileCard?: (item: T) => ReactNode;
  onRowClick?: (item: T) => void;
}

export function AdminTable<T>({
  columns,
  data,
  isLoading = false,
  emptyMessage,
  rowKey,
  expandable,
  mobileCard,
  onRowClick,
}: AdminTableProps<T>) {
  const { t } = useTranslation();
  const settled = useSettled(isLoading);
  const showSkeleton = !settled && data.length === 0;
  const refreshingClass = cn("transition-opacity", isLoading && data.length > 0 && "opacity-60");
  const handleRowClick = (item: T) => (e: React.MouseEvent) => {
    if (!onRowClick) return;
    if ((e.target as HTMLElement).closest("button, a, input, label, [role='button'], [role='switch'], [data-no-row-click]")) {
      return;
    }
    onRowClick(item);
  };
  return (
    <>
      {mobileCard && (
        <div className={cn("sm:hidden min-h-[200px]", refreshingClass)} aria-busy={isLoading}>
          {showSkeleton ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-28 w-full rounded-sm" />
              ))}
            </div>
          ) : data.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-sm text-muted-foreground italic">
              {emptyMessage ?? t("common.noRecords")}
            </div>
          ) : (
            <div className="space-y-3">
              {data.map((item) => (
                <React.Fragment key={rowKey(item)}>
                  {mobileCard(item)}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      )}

      <div className={mobileCard ? "hidden sm:block" : undefined}>
        <div className="bg-background border border-border/50 rounded-sm overflow-hidden min-h-[400px]" aria-busy={isLoading}>
          <Table>
            <TableHeader className="bg-secondary/20">
              <TableRow>
                {columns.map((column, idx) => (
                  <TableHead
                    key={idx}
                    className={`text-spaced-bold h-14 ${column.headerClassName || ""}`}
                  >
                    {column.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className={refreshingClass}>
              {showSkeleton ? (
                Array.from({ length: 8 }).map((_, row) => (
                  <TableRow key={row} className="hover:bg-transparent">
                    {columns.map((_, idx) => (
                      <TableCell key={idx} className="h-16">
                        <Skeleton className="h-4 w-full max-w-28" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-40 text-center muted-italic">
                    {emptyMessage ?? t("common.noRecords")}
                  </TableCell>
                </TableRow>
              ) : (
                data.map((item) => {
                  const key = rowKey(item);
                  const isExpanded = expandable?.expandedRows.includes(key);

                  return (
                    <React.Fragment key={key}>
                      <TableRow
                        onClick={handleRowClick(item)}
                        className={`hover:bg-secondary/5 transition-colors ${isExpanded ? "bg-secondary/10" : ""} ${onRowClick ? "cursor-pointer" : ""}`}
                      >
                        {columns.map((column, idx) => (
                          <TableCell key={idx} className={column.className}>
                            {column.render
                              ? column.render(item)
                              : column.accessor
                                ? (item[column.accessor] as ReactNode)
                                : null}
                          </TableCell>
                        ))}
                      </TableRow>
                      {isExpanded && expandable && (
                        <TableRow className="hover:bg-transparent border-none">
                          <TableCell colSpan={columns.length} className="p-0 border-none">
                            {expandable.renderExpanded(item)}
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  );
}
