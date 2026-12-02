import { useState, useMemo } from "react";

export function usePagination(items = [], pageSize = 12) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(items.length / pageSize);

  const page = Math.min(currentPage, Math.max(totalPages, 1));

  const paginatedItems = useMemo(() => {
    const startIndex = (page - 1) * pageSize;

    return items.slice(startIndex, startIndex + pageSize);
  }, [items, page, pageSize]);

  return {
    currentPage: page,
    setCurrentPage,
    totalPages,
    paginatedItems,
  };
}
