import { useEffect, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";

import { getProductsByIds } from "../services/productService";
import { selectCart, syncCart } from "../redux/slices/cartSlice";
import { selectWishlist, syncWishlist } from "../redux/slices/wishlistSlice";
import { formatProduct } from "../utils/formatProduct";
import toast from "react-hot-toast";

export function useProductSync() {
  const dispatch = useDispatch();
  const lastSyncedProducts = useRef(null);
  const cartItems = useSelector(selectCart);
  const wishlistItems = useSelector(selectWishlist);
  const productIds = useMemo(
    () =>
      [
        ...new Set(
          [...cartItems, ...wishlistItems].map((item) => String(item.id)),
        ),
      ].sort(),
    [cartItems, wishlistItems],
  );

  const {
    data: products,
    isSuccess,
    isError,
    isFetching,
    isFetchedAfterMount,
  } = useQuery({
    queryKey: ["products", "by-ids", productIds],
    queryFn: () => getProductsByIds(productIds),
    enabled: productIds.length > 0,
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: 1,
  });

  useEffect(() => {
    if (isError) {
      toast.error("Failed to refresh saved products.");
    }
  }, [isError]);

  useEffect(() => {
    if (
      productIds.length === 0 ||
      !isSuccess ||
      isFetching ||
      !isFetchedAfterMount ||
      !Array.isArray(products) ||
      products === lastSyncedProducts.current
    ) {
      return;
    }

    lastSyncedProducts.current = products;
    const formattedProducts = products.map(formatProduct);

    dispatch(syncCart(formattedProducts));
    dispatch(syncWishlist(formattedProducts));
  }, [
    products,
    isSuccess,
    isFetching,
    isFetchedAfterMount,
    productIds.length,
    dispatch,
  ]);
}
