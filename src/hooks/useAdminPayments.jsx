import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import toast from "react-hot-toast";

import { useAuth } from "./useAuth";

import { getAllPayments, verifyPayment } from "../services/paymentService";

// Fetch payments
export function useAdminPayments() {
  const { user, isAdmin, loading } = useAuth();

  return useQuery({
    queryKey: ["payments", "admin", user?.uid],

    queryFn: getAllPayments,

    enabled: !loading && !!user?.uid && isAdmin,

    staleTime: 2 * 60 * 1000,

    gcTime: 10 * 60 * 1000,

    refetchOnWindowFocus: false,

    refetchOnReconnect: false,

    refetchInterval: false,

    retry: false,

    retryOnMount: false,
  });
}

// Verify payment
export function useVerifyPayment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: verifyPayment,

    onSuccess: async ({ action }) => {
      const invalidations = [
        queryClient.invalidateQueries({
          queryKey: ["payments", "admin", user?.uid],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-orders", user?.uid],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-order", user?.uid],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-dashboard", user?.uid],
        }),
      ];

      if (action === "received") {
        invalidations.push(
          queryClient.invalidateQueries({
            queryKey: ["admin-customers", user?.uid],
          }),
          queryClient.invalidateQueries({
            queryKey: ["admin-customer", user?.uid],
          }),
          queryClient.invalidateQueries({
            queryKey: ["admin-customer-stats", user?.uid],
          }),
        );
      }

      await Promise.all(invalidations);

      toast.success(
        action === "received"
          ? "Payment verified successfully!"
          : "Payment marked as not received.",
      );
    },

    onError: (error) => {
      toast.error(error.message || "Payment verification failed.");
    },
  });
}
