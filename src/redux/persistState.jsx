import { createAction } from "@reduxjs/toolkit";
import { getStorage, setStorage } from "../utils/storage";

const CART_KEY = "shopnest_cart";
const WISHLIST_KEY = "shopnest_wishlist";
let activeUserId = null;

export const hydrateState = createAction("session/hydrate");

function getUserStorageKey(key, userId) {
  return userId ? `${key}:${encodeURIComponent(userId)}` : key;
}

// Load saved state
export function loadState(userId = activeUserId) {
  const cart = getStorage(getUserStorageKey(CART_KEY, userId), []);
  const wishlist = getStorage(getUserStorageKey(WISHLIST_KEY, userId), []);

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

export function setPersistenceUser(userId) {
  activeUserId = userId || null;
  return loadState(activeUserId);
}

// Save Redux state
export function saveState(state) {
  setStorage(getUserStorageKey(CART_KEY, activeUserId), state.cart.items);
  setStorage(
    getUserStorageKey(WISHLIST_KEY, activeUserId),
    state.wishlist.items,
  );
}
