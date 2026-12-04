import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { getAllApprovedReviews } from "../services/reviewService";
import { calculateRating } from "../utils/calculateRating";

export function useProductRating() {
  const {
  data: reviews,
  isPending,
  isError,
  refetch,
} = useQuery({
  queryKey: ["reviews", "approved"],
  queryFn: getAllApprovedReviews,

  staleTime: 60 * 1000,
  gcTime: 10 * 60 * 1000,

  refetchOnMount: true,
  refetchOnWindowFocus: true,
  refetchOnReconnect: true,

  retry: 1,
});

  const ratings = useMemo(() => {
    const groupedReviews = new Map();

    for (const review of reviews || []) {
      const productId = String(review.productId);

      if (!groupedReviews.has(productId)) {
        groupedReviews.set(productId, []);
      }

      groupedReviews.get(productId).push(review);
    }

    const ratingMap = new Map();

    for (const [productId, productReviews] of groupedReviews) {
      ratingMap.set(productId, calculateRating(productReviews));
    }

    return ratingMap;
  }, [reviews]);

  return {
    ratings,
    isPending,
    isError,
    refetch,
  };
}
