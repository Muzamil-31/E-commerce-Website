import { useSelector, useDispatch } from "react-redux";

import {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  selectCart,
  selectCartCount,
  selectCartTotal,
} from "../redux/slices/cartSlice";

export function useCart() {
  const dispatch = useDispatch();

  const cart = useSelector(selectCart);
  const cartCount = useSelector(selectCartCount);
  const cartTotal = useSelector(selectCartTotal);

  return {
    cart,
    cartCount,
    cartTotal,

    addToCart: (product, quantity = 1) =>
      dispatch(
        addToCart({
          product: {
            id: String(product.id),
            title: product.title,
            thumbnail: product.thumbnail || "",
            price: product.price,
            stock: product.stock,
          },
          quantity,
        }),
      ),

    removeFromCart: (id) => dispatch(removeFromCart(id)),

    updateQuantity: (id, quantity) =>
      dispatch(updateQuantity({ id, quantity })),

    clearCart: () => dispatch(clearCart()),
  };
}
