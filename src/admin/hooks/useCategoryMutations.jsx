import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getAllCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} from "../../services/categoryService";

import toast from "react-hot-toast";

export function useAdminCategories() {
  return useQuery({
    queryKey: ["admin-categories"],
    queryFn: getAllCategories,
    staleTime: 60 * 1000,
  });
}

function invalidateCategories(queryClient) {
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: ["categories"],
    }),

    queryClient.invalidateQueries({
      queryKey: ["admin-categories"],
    }),
  ]);
}

export function useAddCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addCategory,

    onSuccess: async () => {
      await invalidateCategories(queryClient);
      toast.success("Category added successfully");
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCategory,

    onSuccess: async () => {
      await invalidateCategories(queryClient);
      toast.success("Category updated successfully");
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCategory,

    onSuccess: async () => {
      await invalidateCategories(queryClient);
      toast.success("Category deleted successfully");
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });
}
