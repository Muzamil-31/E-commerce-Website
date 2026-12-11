import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import toast from "react-hot-toast";

import { useAuth } from "./useAuth";
import { getCustomerPaymentOrder } from "../services/orderService";
import {
  getPaymentByOrderId,
  submitPaymentReference,
} from "../services/paymentService";

import { PAYMENT_STATUS } from "../utils/paymentStatus";

// Fetch payment
export function usePayment(orderId) {
  const { user, loading } = useAuth();
  const userId = user?.uid;

  return useQuery({
    queryKey: ["payments", userId, orderId],

    queryFn: () => getPaymentByOrderId(orderId),

    enabled: !loading && !!orderId && !!userId,

    staleTime: 30 * 1000,

    gcTime: 5 * 60 * 1000,

    refetchOnWindowFocus: false,

    refetchOnReconnect: false,

    retry: false,

    refetchInterval: (query) => {
      if (query.state.status === "error") {
        return false;
      }

      return query.state.data?.paymentStatus ===
        PAYMENT_STATUS.VERIFICATION_PENDING
        ? 30000
        : false;
    },
  });
}

// Submit payment reference
export function useSubmitPayment() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: submitPaymentReference,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["payments", user?.uid],
        }),

        queryClient.invalidateQueries({
          queryKey: ["paymentOrder", user?.uid],
        }),

        queryClient.invalidateQueries({
          queryKey: ["orders", user?.uid],
        }),
      ]);

      toast.success("Payment submitted for verification!");
    },

    onError: (error) => {
      toast.error(error.message || "Payment submission failed.");
    },
  });
}

// Fetch payment order
export function usePaymentOrder(orderId) {
  const { user, loading } = useAuth();
  const userId = user?.uid;

  return useQuery({
    queryKey: ["paymentOrder", userId, orderId],

    queryFn: () => getCustomerPaymentOrder(orderId),

    enabled: !loading && !!orderId && !!userId,

    staleTime: 30 * 1000,

    gcTime: 5 * 60 * 1000,

    refetchOnWindowFocus: false,

    refetchOnReconnect: false,

    retry: false,

    refetchInterval: (query) => {
      const order = query.state.data;

      if (
        query.state.status === "error" ||
        !order ||
        order.status === "Cancelled" ||
        order.paymentStatus === PAYMENT_STATUS.PAID
      ) {
        return false;
      }

      return 30000;
    },
  });
}
