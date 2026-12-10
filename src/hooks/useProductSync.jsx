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

  // Collect unique saved product IDs
  const productIds = useMemo(
    () =>
      [
        ...new Set(
          [...cartItems, ...wishlistItems].map((item) => String(item.id)),
        ),
      ].sort(),
    [cartItems, wishlistItems],
  );

  // Fetch current product data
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

  // Notify the user without modifying saved products
  useEffect(() => {
    if (isError) {
      toast.error("Failed to refresh saved products.");
    }
  }, [isError]);

  // Synchronize only after a successful server response
  useEffect(() => {
    if (
      productIds.length === 0 ||
      !isSuccess ||
      isError ||
      isFetching ||
      !isFetchedAfterMount ||
      !Array.isArray(products) ||
      products === lastSyncedProducts.current
    ) {
      return;
    }

    const formattedProducts = products.map(formatProduct);

    // Synchronize cart and wishlist
    dispatch(syncCart(formattedProducts));
    dispatch(syncWishlist(formattedProducts));

    lastSyncedProducts.current = products;
  }, [
    products,
    isSuccess,
    isError,
    isFetching,
    isFetchedAfterMount,
    productIds.length,
    dispatch,
  ]);
}
