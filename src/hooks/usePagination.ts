import { useState, useMemo } from "react";

interface UsePaginationOptions<T> {
  data: T[];
  totalItems?: number;
  isServerSide?: boolean;
  dependencies?: any[];
  initialPageSize?: number;
}

export function usePagination<T>({
  data,
  totalItems,
  isServerSide = false,
  dependencies = [],
  initialPageSize = 10,
}: UsePaginationOptions<T>) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  // Reset to page 1 when filters change. Done during render, not in an effect, so
  // server-side tables don't first fetch the old page with the new filters.
  const filtersKey = JSON.stringify(dependencies);
  const [prevFiltersKey, setPrevFiltersKey] = useState(filtersKey);
  if (filtersKey !== prevFiltersKey) {
    setPrevFiltersKey(filtersKey);
    setCurrentPage(1);
  }

  const paginatedData = useMemo(() => {
    if (isServerSide) {
      return data;
    }
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return data.slice(start, end);
  }, [data, currentPage, pageSize, isServerSide]);

  const activeTotalItems = isServerSide ? (totalItems ?? data.length) : data.length;

  return {
    currentPage,
    pageSize,
    setCurrentPage,
    setPageSize,
    paginatedData,
    totalItems: activeTotalItems,
  };
}
