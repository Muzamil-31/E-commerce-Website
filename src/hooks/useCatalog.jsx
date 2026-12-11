import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";

import {
  getProductPage,
  getProductTotal,
  getProducts,
  getProductsByIds,
} from "../services/productService";

import { filterAndSortProducts } from "../utils/productFilters.jsx";
import { COLLECTIONS } from "../config/collections";
import { useRatedProducts } from "./useRatedProducts";
import { selectCart } from "../redux/slices/cartSlice";
import { selectWishlist } from "../redux/slices/wishlistSlice";

const DEFAULT_PAGE_SIZE = 12;

function useProductIdsFromCartAndWishlist() {
  const cartItems = useSelector(selectCart);
  const wishlistItems = useSelector(selectWishlist);

  return useMemo(
    () =>
      [
        ...new Set(
          [...cartItems, ...wishlistItems].map((item) => String(item.id)),
        ),
      ].sort(),
    [cartItems, wishlistItems],
  );
}

// Main catalog hook supporting server and client pagination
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

  const collectionCategories = useMemo(
    () => COLLECTIONS[collection]?.categories || [],
    [collection],
  );

  // Check whether server-side pagination can be used
  const canUseServerQuery = useMemo(() => {
    return (
      !search.trim() &&
      !offersOnly &&
      !topRatedOnly &&
      rating === 0 &&
      sort !== "newest" &&
      sort !== "rating" &&
      sort !== "name-asc" &&
      sort !== "name-desc"
    );
  }, [search, offersOnly, topRatedOnly, rating, sort]);

  // Server-side category plan
  const categoryPlan = useMemo(() => {
    if (category) {
      if (collection && !collectionCategories.includes(category)) {
        return null;
      }

      return {
        op: "==",
        field: "category",
        value: category,
      };
    }

    if (collection) {
      return {
        op: "in",
        field: "category",
        value: collectionCategories,
      };
    }

    return null;
  }, [category, collection, collectionCategories]);

  const hasNoMatch =
    (Boolean(category && collection) &&
      !collectionCategories.includes(category)) ||
    (Boolean(collection) && collectionCategories.length === 0);

  // Catalog filters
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
    [
      search,
      category,
      priceMax,
      rating,
      offersOnly,
      collection,
      topRatedOnly,
      sort,
    ],
  );

  const needsCombinedRatings = rating > 0 || topRatedOnly || sort === "rating";

  // Full catalog query
  const fullCatalogQuery = useQuery({
    queryKey: ["products"],

    queryFn: getProducts,

    enabled: !canUseServerQuery && !needsCombinedRatings && !hasNoMatch,

    staleTime: 5 * 60 * 1000,

    gcTime: 15 * 60 * 1000,
  });

  // Products with combined ratings
  const ratedCatalogQuery = useRatedProducts({
    enabled: !canUseServerQuery && needsCombinedRatings && !hasNoMatch,
  });

  const clientCatalog = useMemo(
    () =>
      needsCombinedRatings
        ? ratedCatalogQuery.data || []
        : fullCatalogQuery.data || [],
    [needsCombinedRatings, ratedCatalogQuery.data, fullCatalogQuery.data],
  );

  // Client-side filtering and sorting
  const clientMatchingProducts = useMemo(
    () =>
      canUseServerQuery
        ? []
        : filterAndSortProducts(clientCatalog, filters, COLLECTIONS),
    [canUseServerQuery, clientCatalog, filters],
  );

  // ================================================================
  // SERVER MODE: Cursor-based pagination + aggregation
  // ================================================================

  const totalQuery = useQuery({
    queryKey: ["catalog", "total", categoryPlan, priceMax],

    queryFn: () =>
      getProductTotal({
        categoryPlan,
        priceMax,
      }),

    enabled: canUseServerQuery && !hasNoMatch,

    staleTime: 5 * 60 * 1000,

    gcTime: 15 * 60 * 1000,

    refetchOnWindowFocus: false,

    retry: false,
  });

  const total = hasNoMatch
    ? 0
    : canUseServerQuery
      ? totalQuery.data
      : clientMatchingProducts.length;

  const totalPages =
    total === undefined ? 1 : Math.max(1, Math.ceil(total / pageSize));

  const currentPage = total === undefined ? page : Math.min(page, totalPages);

  // Generate page query key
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

  // Resolve page cursor and fetch products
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

        staleTime: 2 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
      });

      if (!previousPage.lastDoc) {
        return {
          products: [],
          lastDoc: null,
        };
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

  // Fetch current server page
  const serverProductsQuery = useQuery({
    queryKey: pageQueryKey(currentPage),

    queryFn: () => fetchCatalogPage(currentPage),

    enabled:
      canUseServerQuery &&
      !hasNoMatch &&
      (totalQuery.data !== undefined || currentPage === 1),

    staleTime: 2 * 60 * 1000,

    gcTime: 10 * 60 * 1000,
  });

  // ================================================================
  // CART AND WISHLIST SYNCHRONIZATION
  // ================================================================

  const syncIds = useProductIdsFromCartAndWishlist();

  const syncProductsQuery = useQuery({
    queryKey: ["products", "by-ids", syncIds],

    queryFn: () => getProductsByIds(syncIds),

    enabled: syncIds.length > 0,

    staleTime: 2 * 60 * 1000,

    gcTime: 10 * 60 * 1000,

    refetchOnWindowFocus: false,
  });

  // ================================================================
  // COMPOSITE RESULTS
  // ================================================================

  const isServerMode = canUseServerQuery;

  const isPending = hasNoMatch
    ? false
    : isServerMode
      ? totalQuery.isPending ||
        (!totalQuery.isError && serverProductsQuery.isPending)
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

  // Get visible products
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

  // Fetch next page
  const fetchNextPage = async () => {
    if (!isServerMode || !hasNextPage) {
      return null;
    }

    return queryClient.fetchQuery({
      queryKey: pageQueryKey(currentPage + 1),

      queryFn: () => fetchCatalogPage(currentPage + 1),

      staleTime: 2 * 60 * 1000,

      gcTime: 10 * 60 * 1000,
    });
  };

  // ================================================================
  // RETURN VALUES
  // ================================================================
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

    // Filters
    search,
    category,
    sort,
    offersOnly,
    collection,
    topRatedOnly,

    // Retry failed queries on every page
    refetch: isServerMode
      ? async () => {
          const refetches = [serverProductsQuery.refetch()];

          if (totalQuery.isError) {
            refetches.push(totalQuery.refetch());
          }

          const [pageResult] = await Promise.all(refetches);

          return pageResult;
        }
      : needsCombinedRatings
        ? ratedCatalogQuery.refetch
        : () => fullCatalogQuery.refetch(),

    fetchNextPage,

    // Cart and wishlist synchronization
    syncProducts: syncProductsQuery.data || [],
    isSyncPending: syncProductsQuery.isPending,
  };
}
