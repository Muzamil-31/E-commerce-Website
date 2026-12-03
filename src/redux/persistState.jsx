import { getStorage, setStorage } from "../utils/storage";

const CART_KEY = "shopnest_cart";
const WISHLIST_KEY = "shopnest_wishlist";

// Load saved state
export function loadState() {
  const cart = getStorage(CART_KEY, []);
  const wishlist = getStorage(WISHLIST_KEY, []);

  return {
    cart: {
      items: Array.isArray(cart)
        ? cart.map((item) => ({
            ...item,
            id: String(item.id),
          }))
        : [],
    },

    wishlist: {
      items: Array.isArray(wishlist)
        ? wishlist.map((item) => ({
            ...item,
            id: String(item.id),
          }))
        : [],
    },
  };
}

// Save Redux state
export function saveState(state) {
  setStorage(CART_KEY, state.cart.items);

  setStorage(WISHLIST_KEY, state.wishlist.items);
}
