import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { getAllApprovedReviews } from "../services/reviewService";
import { calculateRating } from "../utils/calculateRating";

export function useProductRating({ enabled = true } = {}) {
  const {
    data: reviews,
    isPending,
    isError,
    refetch,
    dataUpdatedAt,
  } = useQuery({
    queryKey: ["reviews", "approved"],
    queryFn: getAllApprovedReviews,
    enabled,
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: 1,
  });

  const { ratings, reviewsByProduct } = useMemo(() => {
    const groupedReviews = new Map();

    for (const review of reviews || []) {
      const productId = String(review.productId);

      if (!groupedReviews.has(productId)) {
        groupedReviews.set(productId, []);
      }

      groupedReviews.get(productId).push(review);
    }

    const ratingMap = new Map(
      [...groupedReviews].map(([productId, productReviews]) => [
        productId,
        calculateRating(productReviews),
      ]),
    );

    return {
      ratings: ratingMap,
      reviewsByProduct: groupedReviews,
    };
  }, [reviews]);

  return {
    ratings,
    reviewsByProduct,
    isPending,
    isError,
    refetch,
    dataUpdatedAt,
  };
}
