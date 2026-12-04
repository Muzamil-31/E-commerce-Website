import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  confirmPayment,
} from "../../services/orderService";

import { useAuth } from "../../hooks/useAuth";
import toast from "react-hot-toast";

// Fetch all orders
export function useAdminOrders() {
  const { user, isAdmin } = useAuth();

  return useQuery({
    queryKey: ["admin-orders", user?.uid],
    queryFn: getAllOrders,
    enabled: !!user && isAdmin,
    staleTime: 60 * 1000,
  });
}

// Update order status
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateOrderStatus,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-orders"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["admin-order"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-dashboard"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["orders"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["admin-customers"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-customer"],
        }),
      ]);
      await queryClient.invalidateQueries({
        queryKey: ["reviews", "eligibility"],
      });
      toast.success("Order status updated successfully");
    },

    onError: (error) => {
      toast.error(error.message || "Failed to update order status");
    },
  });
}
export function useAdminOrderById(id) {
  const { user, isAdmin } = useAuth();

  return useQuery({
    queryKey: ["admin-order", user?.uid, id],
    queryFn: () => getOrderById(id),
    enabled: !!user && isAdmin && !!id,
    staleTime: 60 * 1000,
  });
}
export function useConfirmPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: confirmPayment,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-orders"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-order"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-dashboard"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["orders"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-customers"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-customer"],
        }),
      ]);

      toast.success("Demo payment confirmed!");
    },

    onError: (error) => {
      toast.error(error.message || "Failed to confirm payment");
    },
  });
}
