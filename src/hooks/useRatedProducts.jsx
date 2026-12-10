import { useMemo } from "react";

import { useProducts } from "./useProducts";
import { useProductRating } from "./useProductRating";
import { calculateRating } from "../utils/calculateRating";

export function useRatedProducts({ enabled = true } = {}) {
  const productsQuery = useProducts({ enabled });

  const {
    reviewsByProduct,
    isPending: ratingsLoading,
    isError: ratingsError,
    refetch: refetchRatings,
  } = useProductRating({ enabled });

  // Combine customer reviews and imported ratings
  const products = useMemo(() => {
    return (productsQuery.data || []).map((product) => {
      const sampleReviews = product.reviews || [];

      const customerReviews = reviewsByProduct?.get(String(product.id)) || [];

      const summary = calculateRating(customerReviews, sampleReviews);

      const originalRating = Number(product.rating) || 0;

      const hasIndividualReviews = summary.totalReviews > 0;

      return {
        ...product,

        originalRating,

        rating: hasIndividualReviews ? summary.averageRating : originalRating,

        reviewCount: summary.totalReviews,

        customerReviewCount: summary.customerReviewCount,

        sampleReviewCount: summary.sampleReviewCount,

        ratingLoading: ratingsLoading,

        ratingError: ratingsError,
      };
    });
  }, [productsQuery.data, reviewsByProduct, ratingsLoading, ratingsError]);

  // Refresh products and ratings
  const refetch = () =>
    Promise.all([productsQuery.refetch(), refetchRatings()]);

  return {
    ...productsQuery,

    data: products,

    // Only product loading controls the catalog loader
    isPending: productsQuery.isPending,

    // Only product failures block the catalog
    isError: productsQuery.isError,

    // Rating states are handled independently
    ratingsLoading,
    ratingsError,

    refetch,
  };
}
