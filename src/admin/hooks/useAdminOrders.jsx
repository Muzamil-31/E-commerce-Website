import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  confirmPayment,
} from "../../services/orderService";

import { useAuth } from "../../hooks/useAuth";
import { PAYMENT_STATUS } from "../../utils/paymentStatus";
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
  const { user } = useAuth();

  return useMutation({
    mutationFn: updateOrderStatus,

    onSuccess: async (_data, { id, status }) => {
      const cachedOrder =
        queryClient.getQueryData(["admin-order", user?.uid, id]) ??
        queryClient
          .getQueryData(["admin-orders", user?.uid])
          ?.find((order) => order.id === id);

      const paymentStatusChangedToPaid =
        status === "Delivered" &&
        cachedOrder?.paymentMethod === "Cash on Delivery" &&
        cachedOrder.paymentStatus !== PAYMENT_STATUS.PAID;

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-orders", user?.uid],
        }),
        queryClient.invalidateQueries({
          queryKey: ["admin-order", user?.uid],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-dashboard", user?.uid],
        }),

        queryClient.invalidateQueries({
          queryKey: ["orders", user?.uid],
        }),
        queryClient.invalidateQueries({
          queryKey: ["admin-customers", user?.uid],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-customer", user?.uid],
        }),
        ...(paymentStatusChangedToPaid
          ? [
              queryClient.invalidateQueries({
                queryKey: ["admin-customer-stats", user?.uid],
              }),
            ]
          : []),
      ]);
      await queryClient.invalidateQueries({
        queryKey: ["reviews", "eligibility", user?.uid],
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
  const { user } = useAuth();

  return useMutation({
    mutationFn: confirmPayment,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-orders", user?.uid],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-order", user?.uid],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-dashboard", user?.uid],
        }),

        queryClient.invalidateQueries({
          queryKey: ["orders", user?.uid],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-customers", user?.uid],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-customer", user?.uid],
        }),
      ]);

      toast.success("Demo payment confirmed!");
    },

    onError: (error) => {
      toast.error(error.message || "Failed to confirm payment");
    },
  });
}
