import { useQuery } from "@tanstack/react-query";

import {
  getExclusiveOfferProducts,
  getNewArrivalProducts,
} from "../services/productService";

import { useProductsWithRatings } from "./useProductsWithRatings";

function useFeaturedProducts(key, queryFn) {
  const productsQuery = useQuery({
    queryKey: ["featured-products", key],
    queryFn: () => queryFn(),
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 1,
  });

  const products = productsQuery.data || [];

  const ratingsEnabled = productsQuery.isSuccess && products.length > 0;

  const ratedProductsQuery = useProductsWithRatings(products, {
    enabled: ratingsEnabled,
  });

  const isError =
    productsQuery.isError || (ratingsEnabled && ratedProductsQuery.isError);

  const isPending =
    !isError &&
    (productsQuery.isPending ||
      (ratingsEnabled && ratedProductsQuery.isPending));

  const refetch = async () => {
    if (productsQuery.isError || !ratingsEnabled) {
      return productsQuery.refetch();
    }

    if (ratedProductsQuery.isError) {
      return ratedProductsQuery.refetch();
    }

    return Promise.all([productsQuery.refetch(), ratedProductsQuery.refetch()]);
  };

  return {
    data: ratedProductsQuery.data ?? products,
    isPending,
    isError,
    refetch,
  };
}

export function useNewArrivals() {
  return useFeaturedProducts("new-arrivals", getNewArrivalProducts);
}

export function useExclusiveOffers() {
  return useFeaturedProducts("offers", getExclusiveOfferProducts);
}
