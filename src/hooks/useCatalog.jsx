import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getProductPage,
  getProductTotal,
  getProducts,
  getProductsByIds,
} from "../services/productService";
import {
  filterAndSortProducts,
  filterProducts,
  sortProducts,
} from "../utils/productFilters.js";
import { COLLECTIONS } from "../config/collections";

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

  const category = searchParams.get("category") || "";
  const search = searchParams.get("search") || "";
  const sort = searchParams.get("sort") || "";
  const offersOnly = searchParams.get("offers") === "true";
  const collection = searchParams.get("collection") || "";
  const topRatedOnly = searchParams.get("topRated") === "true";

  const page = parseInt(searchParams.get("page") || "1", 10);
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

  // ================================================================
  // SERVER MODE: cursor-based pagination + aggregation
  // ================================================================
  const serverProductsQuery = useQuery({
    queryKey: [
      "catalog",
      "page",
      categoryPlan,
      priceMax,
      sort,
      page,
      pageSize,
    ],
    queryFn: async () => {
      return getProductPage({
        categoryPlan,
        priceMax,
        sort,
        pageSize,
      });
    },
    enabled: canUseServerQuery,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    placeholderData: (previous) => previous, // keep previous page visible
  });

  const totalQuery = useQuery({
    queryKey: ["catalog", "total", categoryPlan, priceMax],
    queryFn: () => getProductTotal({ categoryPlan, priceMax }),
    enabled: canUseServerQuery,
    staleTime: 60 * 1000,
  });

  // ================================================================
  // CLIENT MODE: full catalog fetch + client filtering/sorting
  // ================================================================
  const fullCatalogQuery = useQuery({
    queryKey: ["products", "full-catalog"],
    queryFn: getProducts,
    enabled: !canUseServerQuery,
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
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
  const isPending = isServerMode
    ? serverProductsQuery.isPending
    : fullCatalogQuery.isPending;
  const isError = isServerMode
    ? serverProductsQuery.isError
    : fullCatalogQuery.isError;

  // Build filter object for client-side path (includes local UI filters)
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

  const products = useMemo(() => {
    if (isServerMode) {
      return serverProductsQuery.data?.products || [];
    }
    // Client mode: full catalog + client filtering/sorting
    return filterAndSortProducts(fullCatalogQuery.data || [], filters, COLLECTIONS);
  }, [isServerMode, serverProductsQuery.data, fullCatalogQuery.data, filters]);

  const lastDoc = isServerMode ? serverProductsQuery.data?.lastDoc : null;
  const total = isServerMode ? totalQuery.data : fullCatalogQuery.data?.length;

  // Helper to fetch next page (server mode)
  const fetchNextPage = async () => {
    if (!isServerMode || !lastDoc) return;

    const { products: nextProducts, lastDoc: nextLastDoc } = await getProductPage({
      categoryPlan,
      priceMax,
      sort,
      lastDoc,
      pageSize,
    });

    return { products: nextProducts, lastDoc: nextLastDoc };
  };

  return {
    // Data
    products,
    total,
    isPending,
    isError,
    isServerMode,

    // Pagination
    currentPage: page,
    pageSize,
    totalPages: total ? Math.ceil(total / pageSize) : 1,
    hasNextPage: isServerMode ? !!lastDoc : page * pageSize < (total || 0),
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
      : () => fullCatalogQuery.refetch(),
    fetchNextPage,

    // Sync products for cart/wishlist
    syncProducts: syncProductsQuery.data || [],
    isSyncPending: syncProductsQuery.isPending,
  };
}