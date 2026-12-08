import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import toast from "react-hot-toast";

import { useAuth } from "./useAuth";

import { getAllPayments, verifyPayment } from "../services/paymentService";

// Fetch payments
export function useAdminPayments() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["payments", "admin", user?.uid],

    queryFn: getAllPayments,

    enabled: !!user?.uid,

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

  return useMutation({
    mutationFn: verifyPayment,

    onSuccess: async ({ action }) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["payments"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["orders"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["paymentOrder"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["dashboard"],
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
