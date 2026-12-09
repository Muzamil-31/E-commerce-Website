import {
  createSlice,
  createSelector
} from "@reduxjs/toolkit";
import { hydrateState } from "../persistState";

const initialState = {
  items: []
};

const cartSlice = createSlice({
  name: "cart",
  initialState,

  reducers: {

    // Add product to cart
    addToCart: (state, action) => {
      const { product, quantity = 1 } = action.payload;

      if (
        product.stock <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) return;

      const id = String(product.id);

      const existingItem = state.items.find(
        item => item.id === id
      );

      if (existingItem) {
        existingItem.quantity = Math.min(
          existingItem.quantity + quantity,
          product.stock
        );

        existingItem.stock = product.stock;
        existingItem.price = product.price;

      } else {
        state.items.push({
          id,
          title: product.title,
          thumbnail: product.thumbnail,
          price: product.price,
          stock: product.stock,
          quantity: Math.min(quantity, product.stock)
        });
      }
    },

    // Remove product from cart
    removeFromCart: (state, action) => {
      state.items = state.items.filter(
        item => item.id !== String(action.payload)
      );
    },

    // Update quantity
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;

      if (!Number.isInteger(quantity)) return;

      const item = state.items.find(
        item => item.id === String(id)
      );

      if (item && item.stock > 0) {
        item.quantity = Math.max(
          1,
          Math.min(quantity, item.stock)
        );
      }
    },

    // Clear cart
    clearCart: (state) => {
      state.items = [];
    },

    // Synchronize cart with Firestore products
    syncCart: (state, action) => {
      const products = action.payload;

      const productMap = new Map(
        products.map(product => [
          String(product.id),
          product
        ])
      );

      state.items = state.items.flatMap(item => {
        const latestProduct = productMap.get(
          String(item.id)
        );

        if (!latestProduct || latestProduct.stock <= 0) {
          return [];
        }

        return [{
          ...item,
          title: latestProduct.title,
          thumbnail: latestProduct.thumbnail,
          price: latestProduct.price,
          stock: latestProduct.stock,
          quantity: Math.min(
            item.quantity,
            latestProduct.stock
          )
        }];
      });
    }
  },

  extraReducers: (builder) => {
    builder.addCase(hydrateState, (state, action) => {
      state.items = action.payload.cart.items;
    });
  },
});

// Export actions
export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  syncCart
} = cartSlice.actions;

// Selectors
export const selectCart = state => state.cart.items;

export const selectCartCount = createSelector(
  [selectCart],
  items => items.reduce(
    (total, item) => total + item.quantity,
    0
  )
);

export const selectCartTotal = createSelector(
  [selectCart],
  items => items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )
);

export default cartSlice.reducer;