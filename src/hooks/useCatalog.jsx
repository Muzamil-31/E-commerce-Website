import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getProductPage,
  getProductTotal,
  getProducts,
  getProductsByIds,
} from "../services/productService";
import { filterAndSortProducts } from "../utils/productFilters.js";
import { COLLECTIONS } from "../config/collections";
import { useRatedProducts } from "./useRatedProducts";

const DEFAULT_PAGE_SIZE = 12;

function useProductIdsFromCartAndWishlist() {
  const queryClient = useQueryClient();

  // Derive IDs from cached cart/wishlist queries if available
  const cartIds = useMemo(() => {
    try {
      const cartData = queryClient.getQueryData(["cart"]);
      if (cartData?.items) {
        return cartData.items.map((item) => String(item.id));
      }
    } catch {
      // query not in cache
    }
    return [];
  }, [queryClient]);

  const wishlistIds = useMemo(() => {
    try {
      const wishlistData = queryClient.getQueryData(["wishlist"]);
      if (wishlistData?.items) {
        return wishlistData.items.map((item) => String(item.id));
      }
    } catch {
      // query not in cache
    }
    return [];
  }, [queryClient]);

  return [...new Set([...cartIds, ...wishlistIds])];
}

// Main catalog hook supporting both database-level pagination (server mode)
// and full-catalog client-side filtering (client mode).
export function useCatalog({ priceMax = null, rating = 0 } = {}) {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const category = searchParams.get("category") || "";
  const search = searchParams.get("search") || "";
  const sort = searchParams.get("sort") || "";
  const offersOnly = searchParams.get("offers") === "true";
  const collection = searchParams.get("collection") || "";
  const topRatedOnly = searchParams.get("topRated") === "true";

  const requestedPage = Number(searchParams.get("page") || 1);
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;
  const pageSize = DEFAULT_PAGE_SIZE;

  const collectionCategories = COLLECTIONS[collection]?.categories || [];

  // Check if we can use server-side pagination
  // Only search, offersOnly, topRatedOnly, rating filter, and client-side sorts
  // force client mode. priceMax and category CAN be pushed to server.
  const canUseServerQuery = useMemo(() => {
    return (
      !search.trim() &&
      !offersOnly &&
      !topRatedOnly &&
      rating === 0 &&
      sort !== "rating" &&
      sort !== "name-asc" &&
      sort !== "name-desc"
    );
  }, [search, offersOnly, topRatedOnly, rating, sort]);

  // Server-side category plan
  const categoryPlan = useMemo(() => {
    if (category) {
      if (collection && !collectionCategories.includes(category)) {
        return null; // NO_MATCH equivalent
      }
      return { op: "==", field: "category", value: category };
    }
    if (collection) {
      return { op: "in", field: "category", value: collectionCategories };
    }
    return null;
  }, [category, collection, collectionCategories]);
  const hasNoMatch =
    (Boolean(category && collection) &&
      !collectionCategories.includes(category)) ||
    (Boolean(collection) && collectionCategories.length === 0);

  const filters = useMemo(
    () => ({
      search,
      category,
      maxPrice: priceMax,
      rating,
      offersOnly,
      collection,
      topRatedOnly,
      sort,
    }),
    [search, category, priceMax, rating, offersOnly, collection, topRatedOnly, sort],
  );

  const needsCombinedRatings =
    rating > 0 || topRatedOnly || sort === "rating";

  const fullCatalogQuery = useQuery({
    queryKey: ["products", "full-catalog"],
    queryFn: getProducts,
    enabled: !canUseServerQuery && !needsCombinedRatings,
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
  const ratedCatalogQuery = useRatedProducts({
    enabled: !canUseServerQuery && needsCombinedRatings,
  });
  const clientCatalog = needsCombinedRatings
    ? ratedCatalogQuery.data
    : fullCatalogQuery.data || [];

  const clientMatchingProducts = useMemo(
    () =>
      canUseServerQuery
        ? []
        : filterAndSortProducts(
            clientCatalog,
            filters,
            COLLECTIONS,
          ),
    [canUseServerQuery, clientCatalog, filters],
  );

  // ================================================================
  // SERVER MODE: cursor-based pagination + aggregation
  // ================================================================
  const totalQuery = useQuery({
    queryKey: ["catalog", "total", categoryPlan, priceMax],
    queryFn: () => getProductTotal({ categoryPlan, priceMax }),
    enabled: canUseServerQuery && !hasNoMatch,
    staleTime: 60 * 1000,
  });

  const total = hasNoMatch
    ? 0
    : canUseServerQuery
      ? totalQuery.data
      : clientMatchingProducts.length;
  const totalPages =
    total === undefined
      ? 1
      : Math.max(1, Math.ceil(total / pageSize));
  const currentPage =
    total === undefined ? page : Math.min(page, totalPages);

  const pageQueryKey = useCallback(
    (targetPage) => [
      "catalog",
      "page",
      categoryPlan,
      priceMax,
      sort,
      targetPage,
      pageSize,
    ],
    [categoryPlan, priceMax, sort, pageSize],
  );

  const fetchCatalogPage = useCallback(
    async function loadPage(targetPage) {
      if (targetPage <= 1) {
        return getProductPage({
          categoryPlan,
          priceMax,
          sort,
          pageSize,
        });
      }

      const previousPage = await queryClient.fetchQuery({
        queryKey: pageQueryKey(targetPage - 1),
        queryFn: () => loadPage(targetPage - 1),
        staleTime: 30 * 1000,
        retry: 1,
      });

      if (!previousPage.lastDoc) {
        return { products: [], lastDoc: null };
      }

      return getProductPage({
        categoryPlan,
        priceMax,
        sort,
        lastDoc: previousPage.lastDoc,
        pageSize,
      });
    },
    [categoryPlan, pageQueryKey, pageSize, priceMax, queryClient, sort],
  );

  const serverProductsQuery = useQuery({
    queryKey: pageQueryKey(currentPage),
    queryFn: () => fetchCatalogPage(currentPage),
    enabled:
      canUseServerQuery &&
      !hasNoMatch &&
      (totalQuery.data !== undefined || currentPage === 1),
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  // Cart/wishlist sync products (only when needed)
  const syncIds = useProductIdsFromCartAndWishlist();
  const syncProductsQuery = useQuery({
    queryKey: ["products", "by-ids", syncIds],
    queryFn: () => getProductsByIds(syncIds),
    enabled: syncIds.length > 0,
    staleTime: 60 * 1000,
  });

  // ================================================================
  // COMPOSITE RESULTS
  // ================================================================
  const isServerMode = canUseServerQuery;
  const isPending = hasNoMatch
    ? false
    : isServerMode
      ? serverProductsQuery.isPending || totalQuery.isPending
      : needsCombinedRatings
        ? ratedCatalogQuery.isPending
        : fullCatalogQuery.isPending;
  const isError = hasNoMatch
    ? false
    : isServerMode
      ? serverProductsQuery.isError || totalQuery.isError
      : needsCombinedRatings
        ? ratedCatalogQuery.isError
        : fullCatalogQuery.isError;

  const products = useMemo(() => {
    if (hasNoMatch) {
      return [];
    }

    if (isServerMode) {
      return serverProductsQuery.data?.products || [];
    }
    const startIndex = (currentPage - 1) * pageSize;

    return clientMatchingProducts.slice(startIndex, startIndex + pageSize);
  }, [
    currentPage,
    clientMatchingProducts,
    hasNoMatch,
    isServerMode,
    pageSize,
    serverProductsQuery.data,
  ]);

  const lastDoc = isServerMode ? serverProductsQuery.data?.lastDoc : null;
  const hasNextPage = currentPage < totalPages;

  const fetchNextPage = async () => {
    if (!isServerMode || !hasNextPage) {
      return null;
    }

    return queryClient.fetchQuery({
      queryKey: pageQueryKey(currentPage + 1),
      queryFn: () => fetchCatalogPage(currentPage + 1),
      staleTime: 30 * 1000,
      retry: 1,
    });
  };

  return {
    // Data
    products,
    total: total ?? 0,
    isPending,
    isError,
    isServerMode,

    // Pagination
    currentPage,
    pageSize,
    totalPages,
    hasNextPage,
    lastDoc,

    // Filters (read from URL)
    search,
    category,
    sort,
    offersOnly,
    collection,
    topRatedOnly,

    // Actions
    refetch: isServerMode
      ? () => serverProductsQuery.refetch()
      : needsCombinedRatings
        ? ratedCatalogQuery.refetch
        : () => fullCatalogQuery.refetch(),
    fetchNextPage,

    // Sync products for cart/wishlist
    syncProducts: syncProductsQuery.data || [],
    isSyncPending: syncProductsQuery.isPending,
  };
}