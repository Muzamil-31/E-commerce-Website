import { useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { useDebounce } from "./useDebounce";
// Filter STATE management for the product catalog.
//
// This hook owns the URL search parameters (search, category, sort, offers,
// collection, topRated), the local UI-only filters (rating, selected price)
// and their setters. The filtering/sorting math moved to the pure helpers in
// `src/utils/productFilters.jsx`; the catalog data flow is orchestrated by
// `src/hooks/useCatalog.jsx`, which decides between database-level queries
// and the full-catalog client-side path.
export function useProductFilters({ priceLimit = 0 } = {}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const resetPage = useCallback(() => {
    if (!searchParams.has("page")) return;

    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);

        params.delete("page");

        return params;
      },
      { replace: true },
    );
  }, [searchParams, setSearchParams]);

  const category = searchParams.get("category") || "";
  const search = searchParams.get("search") || "";
  const sort = searchParams.get("sort") || "";
  const offersOnly = searchParams.get("offers") === "true";
  const collection = searchParams.get("collection") || "";
  const topRatedOnly = searchParams.get("topRated") === "true";

  const [rating, setRatingValue] = useState(0);
  const [selectedPrice, setSelectedPrice] = useState(null);

  const maxPrice = selectedPrice ?? priceLimit;
  const priceSelected = selectedPrice !== null;

  // Debounced price for database queries
  const debouncedPrice = useDebounce(selectedPrice, 500);

  const debouncedMaxPrice = debouncedPrice ?? priceLimit;
  const setSort = useCallback(
    (value) => {
      setSearchParams((previous) => {
        const params = new URLSearchParams(previous);

        if (value) {
          params.set("sort", value);
        } else {
          params.delete("sort");
        }

        params.delete("page");
        return params;
      });
    },
    [setSearchParams],
  );

  // Update search parameter
  const setSearch = useCallback(
    (value) => {
      setSearchParams(
        (previous) => {
          const params = new URLSearchParams(previous);

          if (value) {
            params.set("search", value);
          } else {
            params.delete("search");
          }

          params.delete("page");
          return params;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  // Category selection
  const setCategory = useCallback(
    (value) => {
      setSearchParams((previous) => {
        const params = new URLSearchParams(previous);

        if (value) {
          params.set("category", value);
        } else {
          params.delete("category");
        }

        params.delete("page");
        return params;
      });
    },
    [setSearchParams],
  );

  // Reset all filters
  const resetFilters = useCallback(() => {
    setSearchParams({});
    setSelectedPrice(null);
    setRatingValue(0);
  }, [setSearchParams]);

  const setMaxPrice = useCallback(
    (value) => {
      setSelectedPrice(value);
      resetPage();
    },
    [resetPage],
  );

  const setRating = useCallback(
    (value) => {
      setRatingValue(value);
      resetPage();
    },
    [resetPage],
  );

  return {
    search,
    setSearch,
    category,
    setCategory,
    maxPrice,
    debouncedMaxPrice,
    setMaxPrice,
    priceLimit,
    priceSelected,
    rating,
    setRating,
    sort,
    setSort,
    resetFilters,
    offersOnly,
    collection,
    topRatedOnly,
  };
}
