import { useQuery } from "@tanstack/react-query";

import {
  getExclusiveOfferProducts,
  getNewArrivalProducts,
} from "../services/productService";
import { useProductsWithRatings } from "./useProductsWithRatings";

function useFeaturedProducts(key, queryFn) {
  const productsQuery = useQuery({
    queryKey: ["featured-products", key],
q    queryFn: () => queryFn(),
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 1,
  });

  const ratedProductsQuery = useProductsWithRatings(
    productsQuery.data || [],
    { enabled: productsQuery.isSuccess },
  );

  return {
    data: ratedProductsQuery.data,
    isPending: productsQuery.isPending || ratedProductsQuery.isPending,
    isError: productsQuery.isError || ratedProductsQuery.isError,
    refetch: () =>
      Promise.all([productsQuery.refetch(), ratedProductsQuery.refetch()]),
  };
}

export function useNewArrivals() {
  return useFeaturedProducts("new-arrivals", getNewArrivalProducts);
}

export function useExclusiveOffers() {
  return useFeaturedProducts("offers", getExclusiveOfferProducts);
}
