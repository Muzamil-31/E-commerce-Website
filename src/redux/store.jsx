import { configureStore } from "@reduxjs/toolkit";

import cartReducer from "./slices/cartSlice";
import wishlistReducer from "./slices/wishlistSlice";

import { loadState, saveState } from "./persistState";

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    wishlist: wishlistReducer,
  },

  preloadedState: loadState(),
});

// Track previous state
let previousState = store.getState();

// Save state whenever cart or wishlist changes
store.subscribe(() => {
  const currentState = store.getState();

  if (
    previousState.cart !== currentState.cart ||
    previousState.wishlist !== currentState.wishlist
  ) {
    saveState(currentState);
  }

  previousState = currentState;
});
