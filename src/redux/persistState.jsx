import { createAction } from "@reduxjs/toolkit";
import { getStorage, setStorage } from "../utils/storage";

const CART_KEY = "shopnest_cart";
const WISHLIST_KEY = "shopnest_wishlist";
let activeUserId = null;
let legacyStateCleared = false;

export const hydrateState = createAction("session/hydrate");

function getUserStorageKey(key, userId) {
  return userId
    ? `${key}_${encodeURIComponent(userId)}`
    : `${key}_guest`;
}

function clearLegacySharedState() {
  if (legacyStateCleared) return;
  legacyStateCleared = true;

  try {
    localStorage.removeItem(CART_KEY);
    localStorage.removeItem(WISHLIST_KEY);
  } catch (error) {
    legacyStateCleared = false;
    console.error(
      "Unable to clear ambiguous legacy cart and wishlist data:",
      error?.name || "storage error",
    );
  }
}

// Load saved state
export function loadState(userId = activeUserId) {
  clearLegacySharedState();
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
