import { useSelector, useDispatch } from "react-redux";

import {
  addToWishlist,
  removeFromWishlist,
  toggleWishlist,
  clearWishlist,
  selectWishlist,
  selectWishlistCount,
} from "../redux/slices/wishlistSlice";

function formatProduct(product) {
  return {
    id: String(product.id),
    title: product.title,
    brand: product.brand || "",
    category: product.category || "",
    thumbnail: product.thumbnail || "",
    price: product.price,
    rating: product.rating ?? 0,
    stock: product.stock,
    discountPercentage: product.discountPercentage ?? 0,
  };
}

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
      dispatch(toggleWishlist(formatProduct(product))),

    clearWishlist: () => dispatch(clearWishlist()),

    isInWishlist: (id) => wishlist.some((item) => item.id === String(id)),
  };
}
