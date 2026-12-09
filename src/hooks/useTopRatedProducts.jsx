import { useQuery } from "@tanstack/react-query";

import { getTopRatedProducts } from "../services/productService";
import { useProductRating } from "./useProductRating";

export function useTopRatedProducts() {
  const ratingsQuery = useProductRating();

  const productsQuery = useQuery({
    queryKey: ["featured-products", "top-rated", ratingsQuery.dataUpdatedAt],
    queryFn: () => getTopRatedProducts(ratingsQuery.ratings),
    enabled: !ratingsQuery.isPending && !ratingsQuery.isError,
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 1,
  });

  return {
    data: productsQuery.data || [],
    isPending:
      ratingsQuery.isPending ||
      (!ratingsQuery.isError && productsQuery.isPending),
    isError: ratingsQuery.isError || productsQuery.isError,
    refetch: () =>
      Promise.all([ratingsQuery.refetch(), productsQuery.refetch()]),
  };
}
