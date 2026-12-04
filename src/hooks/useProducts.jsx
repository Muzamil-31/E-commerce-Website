import { useQuery } from "@tanstack/react-query";

import {
  getProducts,
  getProductById,
  getCategories,
} from "../services/productService";

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: getProducts,

    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,

    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,

    retry: 1,
  });
}

export function useProductById(id) {
  return useQuery({
    queryKey: ["product", String(id)],
    queryFn: () => getProductById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 5 * 60 * 1000,
  });
}
