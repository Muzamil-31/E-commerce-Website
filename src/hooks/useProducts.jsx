import { useQuery } from "@tanstack/react-query";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../config/firebase";

import {
  getProducts,
  getProductById,
  getProductTotal,
  getMaxProductPrice,
  getRelatedProducts,
  getNewArrivalProducts,
  getExclusiveOfferProducts,
  getTopRatedProducts,
} from "../services/productService";

// Fetch all products
export function useProducts({ enabled = true } = {}) {
  return useQuery({
    queryKey: ["products"],
    queryFn: () => getProducts(),
    enabled,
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

// Total number of products matching server-side filters
export function useProductTotal({
  categoryPlan = null,
  priceMax = null,
  enabled = true,
} = {}) {
  return useQuery({
    queryKey: ["products", "total", categoryPlan ?? null, priceMax ?? null],

    queryFn: () =>
      getProductTotal({
        categoryPlan,
        priceMax,
      }),

    enabled,
    staleTime: 60 * 1000,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: 1,
  });
}

// Global maximum product price
export function useMaxProductPrice() {
  return useQuery({
    queryKey: ["products", "max-price"],
    queryFn: getMaxProductPrice,
    staleTime: 60 * 1000,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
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

// Fetch related products by category
export function useRelatedProducts(
  category,
  excludedProductId,
  { enabled = true } = {},
) {
  return useQuery({
    queryKey: ["products", "related", category, excludedProductId],

    queryFn: () => getRelatedProducts(category, excludedProductId),

    enabled: enabled && !!category && !!excludedProductId,

    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 1,
  });
}

// Fetch new arrival products
export function useNewArrivalProducts({ limit = 8, enabled = true } = {}) {
  return useQuery({
    queryKey: ["products", "new-arrivals", limit],

    queryFn: () => getNewArrivalProducts(limit),

    enabled,
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 1,
  });
}

// Fetch exclusive offer products
export function useExclusiveOfferProducts({ limit = 8, enabled = true } = {}) {
  return useQuery({
    queryKey: ["products", "exclusive-offers", limit],

    queryFn: () => getExclusiveOfferProducts(limit),

    enabled,
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 1,
  });
}

// Fetch top rated products
export function useTopRatedProducts(
  ratings,
  { limit = 8, enabled = true } = {},
) {
  // Create a serializable snapshot of the ratings Map
  const ratingsSnapshot = Array.from(
    ratings.entries(),
    ([productId, rating]) => ({
      id: String(productId),
      averageRating: rating.averageRating ?? 0,
      totalReviews: rating.totalReviews ?? 0,
    }),
  ).sort((a, b) => a.id.localeCompare(b.id));

  return useQuery({
    queryKey: ["products", "top-rated", limit, ratingsSnapshot],

    queryFn: () => getTopRatedProducts(ratings, limit),

    enabled: enabled && ratings.size > 0,

    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 1,
  });
}
