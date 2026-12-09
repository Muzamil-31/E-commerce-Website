import { useCallback, useEffect, useMemo, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";

import { getProductPage } from "../services/productService";
import { useProductTotal } from "./useProducts";
import { useProductsWithRatings } from "./useProductsWithRatings";
import { useRatedProducts } from "./useRatedProducts";
import {
  canUseServerQuery,
  NO_MATCH,
  resolveCatalogCategory,
} from "../utils/catalogQuery.js";
import { filterAndSortProducts } from "../utils/productFilters.js";
import { COLLECTIONS } from "../config/collections";

const PAGE_SIZE = 12;
const EMPTY_CATEGORIES = [];

export function useCatalog(filters = {}) {
  const search = filters.search || "";
  const category = filters.category || "";
  const sort = filters.sort || "";
  const offersOnly = Boolean(filters.offersOnly);
  const collection = filters.collection || "";
  const topRatedOnly = Boolean(filters.topRatedOnly);
  const rating = Number(filters.rating) || 0;
  const priceSelected = Boolean(filters.priceSelected);
  const maxPrice = filters.maxPrice;
  const priceMax = priceSelected ? maxPrice : null;

  const isServerMode = canUseServerQuery({
    search,
    offersOnly,
    topRatedOnly,
    rating,
    priceSelected,
    sort,
  });

  const collectionCategories =
    COLLECTIONS[collection]?.categories || EMPTY_CATEGORIES;
  const categoryPlan = useMemo(
    () =>
      resolveCatalogCategory({
        category,
        collection: COLLECTIONS[collection] ? collection : "",
        collectionCategories,
      }),
    [category, collection, collectionCategories],
  );
  const hasNoMatches = categoryPlan === NO_MATCH;
  const categoryQueryKey = hasNoMatches
    ? { noMatch: true, category, collection }
    : categoryPlan;

  const filterSignature = JSON.stringify([
    search,
    category,
    sort,
    offersOnly,
    collection,
    topRatedOnly,
    rating,
    priceSelected,
    priceMax,
  ]);
  const [pageState, setPageState] = useState({
    signature: filterSignature,
    page: 1,
  });
  const currentPage =
    pageState.signature === filterSignature ? pageState.page : 1;
  const setCurrentPage = useCallback(
    (page) => setPageState({ signature: filterSignature, page }),
    [filterSignature],
  );

  const {
    data: serverProductsData,
    fetchNextPage,
    hasNextPage: serverHasNextPage,
    isFetchingNextPage,
    isPending: serverIsPending,
    isError: serverIsError,
    refetch: refetchServerProducts,
  } = useInfiniteQuery({
    queryKey: [
      "catalog",
      "pages",
      categoryQueryKey,
      priceMax,
      sort,
      PAGE_SIZE,
    ],
    initialPageParam: null,
    queryFn: ({ pageParam }) =>
      getProductPage({
        categoryPlan: hasNoMatches ? null : categoryPlan,
        priceMax,
        sort,
        lastDoc: pageParam,
        pageSize: PAGE_SIZE,
      }),
    getNextPageParam: (lastPage) => lastPage.lastDoc ?? undefined,
    enabled: isServerMode && !hasNoMatches,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  const totalQuery = useProductTotal({
    categoryPlan: hasNoMatches ? null : categoryPlan,
    priceMax,
    enabled: isServerMode && !hasNoMatches,
  });

  const fullCatalogQuery = useRatedProducts({ enabled: !isServerMode });
  const pages = serverProductsData?.pages || [];
  const serverPage = pages[currentPage - 1];

  useEffect(() => {
    if (
      isServerMode &&
      !hasNoMatches &&
      currentPage > pages.length &&
      serverHasNextPage &&
      !isFetchingNextPage
    ) {
      void fetchNextPage();
    }
  }, [
    isServerMode,
    hasNoMatches,
    currentPage,
    pages.length,
    serverHasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  ]);

  const pageRatingQuery = useProductsWithRatings(
    serverPage?.products || [],
    { enabled: isServerMode && !hasNoMatches },
  );

  const clientProducts = useMemo(
    () =>
      filterAndSortProducts(
        fullCatalogQuery.data || [],
        {
          search,
          category,
          maxPrice: priceSelected ? maxPrice : null,
          rating,
          offersOnly,
          collection,
          topRatedOnly,
          sort,
        },
        COLLECTIONS,
      ),
    [
      fullCatalogQuery.data,
      search,
      category,
      maxPrice,
      priceSelected,
      rating,
      offersOnly,
      collection,
      topRatedOnly,
      sort,
    ],
  );

  const total = isServerMode
    ? hasNoMatches
      ? 0
      : totalQuery.data || 0
    : clientProducts.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const products = isServerMode
    ? pageRatingQuery.data
    : clientProducts.slice(pageStart, pageStart + PAGE_SIZE);
  const ratingsRequired =
    rating > 0 || topRatedOnly || sort === "rating";

  const isPending = isServerMode
    ? hasNoMatches
      ? false
      : serverIsPending ||
        totalQuery.isPending ||
        currentPage > pages.length ||
        (Boolean(serverPage?.products.length) && pageRatingQuery.isPending)
    : fullCatalogQuery.isPending ||
      (ratingsRequired && fullCatalogQuery.ratingsLoading);

  const isError = isServerMode
    ? !hasNoMatches &&
      (serverIsError ||
        totalQuery.isError ||
        pageRatingQuery.isError)
    : fullCatalogQuery.isError ||
      (ratingsRequired && fullCatalogQuery.ratingsError);

  const refetch = () =>
    isServerMode
      ? Promise.all([refetchServerProducts(), totalQuery.refetch()])
      : fullCatalogQuery.refetch();

  return {
    products: products || [],
    total,
    isPending,
    isError,
    isServerMode,
    currentPage,
    pageSize: PAGE_SIZE,
    totalPages,
    hasNextPage: currentPage < totalPages,
    setCurrentPage,
    refetch,
  };
}
