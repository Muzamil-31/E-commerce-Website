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
    queryFn: getProducts,

    enabled,

    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });
}

// Fetch single product
export function useProductById(id) {
  return useQuery({
    queryKey: ["products", String(id)],
    queryFn: () => getProductById(id),

    enabled: !!id,

    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

// Total matching products
export function useProductTotal({
  categoryPlan = null,
  priceMax = null,
  enabled = true,
} = {}) {
  return useQuery({
    queryKey: ["catalog", "total", categoryPlan ?? null, priceMax ?? null],

    queryFn: () =>
      getProductTotal({
        categoryPlan,
        priceMax,
      }),

    enabled,

    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,

    retry: false,
  });
}

// Global maximum product price
export function useMaxProductPrice() {
  return useQuery({
    queryKey: ["products", "max-price"],
    queryFn: getMaxProductPrice,

    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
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

    staleTime: 10 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
  });
}

// Fetch related products
export function useRelatedProducts(
  category,
  excludedProductId,
  { enabled = true } = {},
) {
  return useQuery({
    queryKey: ["products", "related", category, excludedProductId],

    queryFn: () => getRelatedProducts(category, excludedProductId),

    enabled: enabled && !!category && !!excludedProductId,

    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });
}

// Fetch new arrivals
export function useNewArrivalProducts({ limit = 8, enabled = true } = {}) {
  return useQuery({
    queryKey: ["products", "new-arrivals", limit],

    queryFn: () => getNewArrivalProducts(limit),

    enabled,

    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });
}

// Fetch exclusive offers
export function useExclusiveOfferProducts({ limit = 8, enabled = true } = {}) {
  return useQuery({
    queryKey: ["products", "exclusive-offers", limit],

    queryFn: () => getExclusiveOfferProducts(limit),

    enabled,

    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });
}

// Fetch top-rated products
export function useTopRatedProducts(
  ratings,
  { limit = 8, enabled = true } = {},
) {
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

    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });
}
