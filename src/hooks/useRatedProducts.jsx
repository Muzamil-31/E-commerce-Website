import { useMemo } from "react";

import { useProducts } from "./useProducts";
import { useProductRating } from "./useProductRating";

export function useRatedProducts({ enabled = true } = {}) {
  const productsQuery = useProducts({ enabled });

  const {
    ratings,
    isPending: ratingsLoading,
    isError: ratingsError,
    refetch: refetchRatings,
  } = useProductRating({ enabled });

  const products = useMemo(() => {
    return (productsQuery.data || []).map((product) => {
      const summary = ratings.get(String(product.id));

      return {
        ...product,
        rating: summary?.averageRating ?? 0,
        reviewCount: summary?.totalReviews ?? 0,
        ratingLoading: ratingsLoading,
        ratingError: ratingsError,
      };
    });
  }, [productsQuery.data, ratings, ratingsLoading, ratingsError]);

  return {
    ...productsQuery,
    data: products,

    isPending: productsQuery.isPending,
    isError: productsQuery.isError,

    ratingsLoading,
    ratingsError,

    refetch: () => Promise.all([productsQuery.refetch(), refetchRatings()]),
  };
}
