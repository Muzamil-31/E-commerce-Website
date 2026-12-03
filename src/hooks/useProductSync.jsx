import { useEffect } from "react";
import { useDispatch } from "react-redux";

import { useProducts } from "./useProducts";
import { syncCart } from "../redux/slices/cartSlice";
import { syncWishlist } from "../redux/slices/wishlistSlice";
import { formatProduct } from "../utils/formatProduct";

export function useProductSync() {
  const dispatch = useDispatch();

  const {
    data: products,
    isSuccess,
    isFetching,
    isFetchedAfterMount,
    dataUpdatedAt,
  } = useProducts();

  useEffect(() => {
    if (
      !isSuccess ||
      isFetching ||
      !isFetchedAfterMount ||
      !Array.isArray(products)
    ) {
      return;
    }

    const formattedProducts = products.map(formatProduct);

    dispatch(syncCart(formattedProducts));
    dispatch(syncWishlist(formattedProducts));
  }, [
    products,
    isSuccess,
    isFetching,
    isFetchedAfterMount,
    dataUpdatedAt,
    dispatch,
  ]);
}
