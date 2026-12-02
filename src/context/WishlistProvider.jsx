import { useState, useEffect } from "react";
import { getStorage, setStorage } from "../utils/storage";
import { WishlistContext } from "./WishlistContext";


export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState(() =>
    getStorage("shopnest_wishlist"),
  );

  useEffect(() => {
    setStorage("shopnest_wishlist", wishlist);
  }, [wishlist]);

  function addToWishlist(product) {
    setWishlist((prev) =>
      prev.some((item) => item.id === product.id) ? prev : [...prev, product],
    );
  }

  function removeFromWishlist(id) {
    setWishlist((prev) => prev.filter((item) => item.id !== id));
  }

  function toggleWishlist(product) {
    setWishlist((prev) =>
      prev.some((item) => item.id === product.id)
        ? prev.filter((item) => item.id !== product.id)
        : [...prev, product],
    );
  }

  function isInWishlist(id) {
    return wishlist.some((item) => item.id === id);
  }

  const wishlistCount = wishlist.length;

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistCount,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}
