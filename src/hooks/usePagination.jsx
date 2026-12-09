import { useState, useMemo, useCallback } from "react";

export function usePagination(items = [], pageSize = 12) {
  const [currentPage, setCurrentPage] = useState(1);
  const normalizedPageSize =
    Number.isInteger(pageSize) && pageSize > 0 ? pageSize : 12;

  const totalPages = Math.ceil(items.length / normalizedPageSize);
  const lastPage = Math.max(totalPages, 1);
  const page = Math.min(Math.max(currentPage, 1), lastPage);

  const setPage = useCallback(
    (nextPage) => {
      setCurrentPage((previousPage) => {
        const requestedPage =
          typeof nextPage === "function" ? nextPage(previousPage) : nextPage;
        const numericPage = Number(requestedPage);

        if (!Number.isFinite(numericPage)) {
          return previousPage;
        }

        return Math.min(Math.max(Math.trunc(numericPage), 1), lastPage);
      });
    },
    [lastPage],
  );

  const paginatedItems = useMemo(() => {
    const startIndex = (page - 1) * normalizedPageSize;

    return items.slice(startIndex, startIndex + normalizedPageSize);
  }, [items, page, normalizedPageSize]);

  return {
    currentPage: page,
    setCurrentPage: setPage,
    totalPages,
    paginatedItems,
  };
}
