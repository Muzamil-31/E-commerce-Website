import { useMemo } from "react";

import { useRatedProducts } from "./useRatedProducts";

export function useTopRatedProducts() {
  const ratedProductsQuery = useRatedProducts();

  const products = useMemo(
    () =>
      ratedProductsQuery.data
        .filter(
          (product) =>
            product.stock > 0 &&
            product.rating >= 4 &&
            (product.reviewCount > 0 || product.originalRating > 0),
        )
        .sort(
          (a, b) =>
            b.rating - a.rating ||
            b.reviewCount - a.reviewCount ||
            (String(a.id) < String(b.id)
              ? -1
              : String(a.id) > String(b.id)
                ? 1
                : 0),
        )
        .slice(0, 8),
    [ratedProductsQuery.data],
  );

  return {
    data: products,
    isPending: ratedProductsQuery.isPending,
    isError: ratedProductsQuery.isError,
    refetch: ratedProductsQuery.refetch,
  };
}
