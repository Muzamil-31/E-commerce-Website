import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import toast from "react-hot-toast";
import { useAuth } from "./useAuth";

import {
  getProductReviews,
  getMyReview,
  getEligibleOrder,
  addReview,
  updateReview,
  deleteReview,
} from "../services/reviewService";

// Refresh review data after mutations
function invalidateReviewQueries(queryClient) {
  return queryClient.invalidateQueries({
    queryKey: ["reviews"],
  });
}

// Get approved product reviews
export function useProductReviews(productId) {
  return useQuery({
    queryKey: ["reviews", "product", String(productId)],
    queryFn: () => getProductReviews(productId),
    enabled: !!productId,
    staleTime: 1000 * 60,
  });
}

// Get logged-in customer's review
export function useMyReview(productId) {
  const { user, loading } = useAuth();

  return useQuery({
    queryKey: ["reviews", "customer", user?.uid, String(productId)],
    queryFn: () => getMyReview(productId),
    enabled: !loading && !!user && !!productId,
    staleTime: 1000 * 60,
  });
}

// Check delivered purchase eligibility
export function useReviewEligibility(productId) {
  const { user, loading } = useAuth();

  return useQuery({
    queryKey: ["reviews", "eligibility", user?.uid, String(productId)],

    queryFn: () => getEligibleOrder(productId),

    enabled: !loading && !!user && !!productId,

    staleTime: 0,

    refetchOnMount: "always",

    refetchOnWindowFocus: "always",

    refetchOnReconnect: true,
  });
}

// Submit review
export function useAddReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addReview,

    onSuccess: async () => {
      await invalidateReviewQueries(queryClient);

      toast.success("Review submitted for approval!");
    },

    onError: (error) => {
      toast.error(error.message || "Failed to submit review");
    },
  });
}

// Update review
export function useUpdateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateReview,

    onSuccess: async () => {
      await invalidateReviewQueries(queryClient);

      toast.success("Review updated and submitted for approval!");
    },

    onError: (error) => {
      toast.error(error.message || "Failed to update review");
    },
  });
}

// Delete review
export function useDeleteReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteReview,

    onSuccess: async () => {
      await invalidateReviewQueries(queryClient);

      toast.success("Review deleted successfully!");
    },

    onError: (error) => {
      toast.error(error.message || "Failed to delete review");
    },
  });
}
