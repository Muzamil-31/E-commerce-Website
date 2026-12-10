import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import toast from "react-hot-toast";
import { useAuth } from "../../hooks/useAuth";

import {
  getAllReviews,
  adminEditReview,
  updateReviewStatus,
  adminDeleteReview,
} from "../../services/reviewService";

// Fetch all reviews for admin
export function useAdminReviews() {
  const { user, isAdmin, loading } = useAuth();

  return useQuery({
    queryKey: ["reviews", "admin", user?.uid],
    queryFn: getAllReviews,
    enabled: !loading && !!user && isAdmin,
    staleTime: 1000 * 60,
  });
}

// Approve or reject a review
export function useUpdateReviewStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateReviewStatus,

    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ["reviews"],
      });

      toast.success(`Review ${variables.status.toLowerCase()} successfully!`);
    },

    onError: (error) => {
      toast.error(error.message || "Failed to update review status");
    },
  });
}

export function useAdminEditReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminEditReview,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["reviews"],
      });

      toast.success("Review updated successfully!");
    },

    onError: (error) => {
      toast.error(error.message || "Failed to edit review");
    },
  });
}

// Admin deletes a review
export function useAdminDeleteReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminDeleteReview,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["reviews"],
      });

      toast.success("Review deleted successfully!");
    },

    onError: (error) => {
      toast.error(error.message || "Failed to delete review");
    },
  });
}
