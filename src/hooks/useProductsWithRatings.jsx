import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { getApprovedReviewsForProducts } from "../services/reviewService";
import { calculateRating } from "../utils/calculateRating";

export function useProductsWithRatings(products = [], { enabled = true } = {}) {
  const productIds = useMemo(
    () => [...new Set(products.map((product) => String(product.id)))].sort(),
    [products],
  );

  const reviewsQuery = useQuery({
    queryKey: ["reviews", "approved-products", productIds],
    queryFn: () => getApprovedReviewsForProducts(productIds),
    enabled: enabled && productIds.length > 0,
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 1,
  });

  const ratings = useMemo(() => {
    const reviewsByProduct = new Map();

    for (const review of reviewsQuery.data || []) {
      const productId = String(review.productId);
      const productReviews = reviewsByProduct.get(productId) || [];
      productReviews.push(review);
      reviewsByProduct.set(productId, productReviews);
    }

    return new Map(
      [...reviewsByProduct].map(([productId, reviews]) => [
        productId,
        calculateRating(reviews),
      ]),
    );
  }, [reviewsQuery.data]);

  const ratedProducts = useMemo(
    () =>
      products.map((product) => {
        const rating = ratings.get(String(product.id));

        return {
          ...product,
          rating: rating?.averageRating ?? 0,
          reviewCount: rating?.totalReviews ?? 0,
          ratingLoading: enabled && reviewsQuery.isPending,
          ratingError: enabled && reviewsQuery.isError,
        };
      }),
    [products, ratings, enabled, reviewsQuery.isPending, reviewsQuery.isError],
  );

  return {
    data: ratedProducts,
    isPending:
      enabled && productIds.length > 0 && reviewsQuery.isPending,
    isError: enabled && reviewsQuery.isError,
    refetch: reviewsQuery.refetch,
    dataUpdatedAt: reviewsQuery.dataUpdatedAt,
  };
}
