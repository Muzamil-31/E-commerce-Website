import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import toast from "react-hot-toast";

import { auth } from "../config/firebase";
import { getCustomerPaymentOrder } from "../services/orderService";
import {
  getPaymentByOrderId,
  submitPaymentReference,
} from "../services/paymentService";

// Fetch payment
export function usePayment(orderId) {
  const userId = auth.currentUser?.uid;

  return useQuery({
    queryKey: ["payments", userId, orderId],

    queryFn: () => getPaymentByOrderId(orderId),

    enabled: !!orderId && !!userId,

    staleTime: 0,

    refetchOnWindowFocus: true,

    refetchInterval: (query) =>
      query.state.data?.paymentStatus === "Verification Pending"
        ? 15000
        : false,

    retry: 1,
  });
}

// Submit payment reference
export function useSubmitPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitPaymentReference,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["payments"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["paymentOrder"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["orders"],
        }),
      ]);

      toast.success("Payment submitted for verification!");
    },

    onError: (error) => {
      toast.error(error.message || "Payment submission failed.");
    },
  });
}
//payment hooks:
export function usePaymentOrder(orderId) {
  const userId = auth.currentUser?.uid;

  return useQuery({
    queryKey: ["paymentOrder", userId, orderId],

    queryFn: () => getCustomerPaymentOrder(orderId),

    enabled: !!orderId && !!userId,

    staleTime: 0,

    refetchOnMount: "always",

    refetchOnWindowFocus: true,

    retry: 1,

    refetchInterval: 15000,
  });
}
