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

  return useMutation({
    mutationFn: placeOrder,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-dashboard"],
      });

      queryClient.invalidateQueries({
        queryKey: ["orders"],
      });

      queryClient.invalidateQueries({
        queryKey: ["admin-orders"],
      });
      queryClient.invalidateQueries({
        queryKey: ["admin-customers"],
      });

      queryClient.invalidateQueries({
        queryKey: ["admin-customer"],
      });

      toast.success("Order placed successfully!");
    },

    onError: (error) => {
      toast.error(error.message || "Failed to place order");
    },
  });
}
// Fetch customer order history
export function useMyOrders() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["orders", user?.uid],
    queryFn: getMyOrders,
    enabled: !!user,
    staleTime: 60 * 1000,
  });
}

// Fetch individual customer order
export function useMyOrderById(id) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["orders", user?.uid, id],
    queryFn: () => getMyOrderById(id),
    enabled: !!user && !!id,
    staleTime: 60 * 1000,
  });
}
