import { useState, useEffect, useMemo } from "react";
import { getStorage, setStorage } from "../utils/storage";
import { CartContext } from "./CartContext";


export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => getStorage("shopnest_cart"));

  useEffect(() => {
    setStorage("shopnest_cart", cart);
  }, [cart]);

  // Add product
  function addToCart(product, quantity = 1) {
    if (product.stock <= 0) return;

    setCart((prevCart) => {
      const existingProduct = prevCart.find((item) => item.id === product.id);

      if (existingProduct) {
        return prevCart.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + quantity, product.stock),
              }
            : item,
        );
      }

      return [
        ...prevCart,
        {
          ...product,
          quantity: Math.min(quantity, product.stock),
        },
      ];
    });
  }

  // Remove product
  function removeFromCart(id) {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  }

  // Update quantity
  function updateQuantity(id, quantity) {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: Math.max(1, Math.min(quantity, item.stock)),
            }
          : item,
      ),
    );
  }

  // Clear cart
  function clearCart() {
    setCart([]);
  }

  // Total product quantity
  const cartCount = useMemo(() => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }, [cart]);

  // Total price
  const cartTotal = useMemo(() => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  }, [cart]);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
