import { useQuery } from "@tanstack/react-query";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../config/firebase";

import { getProducts, getProductById } from "../services/productService";

// Fetch all products
export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: () => getProducts(),
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: 1,
  });
}

// Fetch single product
export function useProductById(id) {
  return useQuery({
    queryKey: ["products", String(id)],
    queryFn: () => getProductById(id),
    enabled: !!id,
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 1,
  });
}

// Fetch categories
export function useCategories() {
  return useQuery({
    queryKey: ["categories"],

    queryFn: async () => {
      const snapshot = await getDocs(collection(db, "categories"));

      return snapshot.docs.map((doc) => doc.data().slug || doc.id);
    },

    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 1,
  });
}
