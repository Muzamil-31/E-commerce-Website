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

    staleTime: 0,

    gcTime: 0,

    refetchOnMount: "always",

    refetchOnWindowFocus: true,

    refetchInterval: 15000,

    retry: 1,
  });
}

// Verify payment
export function useVerifyPayment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: verifyPayment,

    onSuccess: async ({ action }) => {
      await Promise.all([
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
          queryKey: ["paymentOrder", user?.uid],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-dashboard", user?.uid],
        }),
      ]);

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
