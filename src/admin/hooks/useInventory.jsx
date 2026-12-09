import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateStock } from "../../services/inventoryService";
import toast from "react-hot-toast";

export function useUpdateStock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateStock,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["catalog"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["products"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["featured-products"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-dashboard"],
        }),
      ]);

      toast.success("Stock updated successfully");
    },

    onError: () => {
      toast.error("Failed to update stock");
    },
  });
}
