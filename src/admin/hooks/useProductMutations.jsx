import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  addProduct,
  updateProduct,
  deleteProduct,
} from "../../services/productService";

import toast from "react-hot-toast";

function invalidateProductQueries(queryClient) {
  return Promise.all([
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
}

// Add product mutation
export function useAddProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addProduct,

    onSuccess: async () => {
      await invalidateProductQueries(queryClient);
      toast.success("Product added successfully");
    },

    onError: () => {
      toast.error("Failed to add product");
    },
  });
}

// Update product mutation
export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, product }) => updateProduct(id, product),

    onSuccess: async () => {
      await invalidateProductQueries(queryClient);
      toast.success("Product updated successfully");
    },

    onError: () => {
      toast.error("Failed to update product");
    },
  });
}

// Delete product mutation
export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProduct,

    onSuccess: async () => {
      await invalidateProductQueries(queryClient);
      toast.success("Product deleted successfully");
    },

    onError: () => {
      toast.error("Failed to delete product");
    },
  });
}
