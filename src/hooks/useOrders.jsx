import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  placeOrder,
  getMyOrders,
  getMyOrderById,
} from "../services/orderService";

import { useAuth } from "./useAuth";
import toast from "react-hot-toast";

export function usePlaceOrder() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: placeOrder,

    onSuccess: (order) => {
      queryClient.invalidateQueries({
        queryKey: ["orders", user?.uid],
      });

      if (order.paymentMethod === "UPI") {
        toast.success("Order created. Please complete your payment.");
      } else if (order.paymentMethod === "Cash on Delivery") {
        toast.success("Order placed successfully!");
      } else {
        toast.success("Order created. Payment is pending.");
      }
    },

    onError: (error) => {
      toast.error(error.message || "Failed to place order.");
    },
  });
}
// Fetch customer order history
export function useMyOrders() {
  const { user, loading } = useAuth();

  return useQuery({
    queryKey: ["orders", user?.uid],
    queryFn: getMyOrders,
    enabled: !loading && !!user,
    staleTime: 60 * 1000,
  });
}

// Fetch individual customer order
export function useMyOrderById(id) {
  const { user, loading } = useAuth();

  return useQuery({
    queryKey: ["orders", user?.uid, id],
    queryFn: () => getMyOrderById(id),
    enabled: !loading && !!user && !!id,
    staleTime: 60 * 1000,
  });
}
