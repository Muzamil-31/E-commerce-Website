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

  const products = useMemo(() => {
    return (productsQuery.data || []).map((product) => {
      const sampleReviews = product.reviews;
      const summary = calculateRating(
        reviewsByProduct.get(String(product.id)) || [],
        sampleReviews,
      );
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
  }, [
    productsQuery.data,
    reviewsByProduct,
    ratingsLoading,
    ratingsError,
  ]);

  return {
    ...productsQuery,
    data: products,

    isPending: productsQuery.isPending || ratingsLoading,
    isError: productsQuery.isError || ratingsError,

    ratingsLoading,
    ratingsError,

    refetch: () => Promise.all([productsQuery.refetch(), refetchRatings()]),
  };
}
