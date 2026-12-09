import { useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";

import {
  addToWishlist,
  removeFromWishlist,
  toggleWishlist as toggleWishlistAction,
  clearWishlist,
  selectWishlist,
  selectWishlistCount,
  selectIsInWishlist,
} from "../redux/slices/wishlistSlice";
import { formatProduct } from "../utils/formatProduct";

export function useWishlist() {
  const dispatch = useDispatch();

  const wishlist = useSelector(selectWishlist);

  const wishlistCount = useSelector(selectWishlistCount);

  return {
    wishlist,
    wishlistCount,

    addToWishlist: (product) => dispatch(addToWishlist(formatProduct(product))),

    removeFromWishlist: (id) => dispatch(removeFromWishlist(id)),

    toggleWishlist: (product) =>
      dispatch(toggleWishlistAction(formatProduct(product))),

    clearWishlist: () => dispatch(clearWishlist()),

    isInWishlist: (id) => wishlist.some((item) => item.id === String(id)),
  };
}

export function useWishlistProduct(product) {
  const dispatch = useDispatch();
  const productId = String(product.id);
  const isInWishlist = useSelector((state) =>
    selectIsInWishlist(state, productId),
  );
  const toggleWishlist = useCallback(
    () => dispatch(toggleWishlistAction(formatProduct(product))),
    [dispatch, product],
  );

  return { isInWishlist, toggleWishlist };
}
