import { createSlice } from "@reduxjs/toolkit";
import { hydrateState } from "../persistState";

const initialState = {
  items: [],
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,

  reducers: {
    // Add product
    addToWishlist: (state, action) => {
      const product = action.payload;

      const id = String(product.id);

      const exists = state.items.some((item) => item.id === id);

      if (!exists) {
        state.items.push({
          id,
          title: product.title,
          brand: product.brand || "",
          category: product.category,
          thumbnail: product.thumbnail,
          price: product.price,
          rating: product.rating ?? 0,
          stock: product.stock,
          discountPercentage: product.discountPercentage ?? 0,
        });
      }
    },

    // Remove product
    removeFromWishlist: (state, action) => {
      state.items = state.items.filter(
        (item) => item.id !== String(action.payload),
      );
    },

    // Toggle wishlist
    toggleWishlist: (state, action) => {
      const product = action.payload;

      const id = String(product.id);

      const exists = state.items.some((item) => item.id === id);

      if (exists) {
        state.items = state.items.filter((item) => item.id !== id);
      } else {
        state.items.push({
          id,
          title: product.title,
          brand: product.brand || "",
          category: product.category,
          thumbnail: product.thumbnail,
          price: product.price,
          rating: product.rating ?? 0,
          stock: product.stock,
          discountPercentage: product.discountPercentage ?? 0,
        });
      }
    },

    // Clear wishlist
    clearWishlist: (state) => {
      state.items = [];
    },
    syncWishlist: (state, action) => {
      const products = action.payload;

      const productMap = new Map(
        products.map((product) => [String(product.id), product]),
      );

      state.items = state.items.flatMap((item) => {
        const latestProduct = productMap.get(String(item.id));

        // Remove deleted products
        if (!latestProduct) {
          return [];
        }

        // Update product information
        return [
          {
            ...item,
            ...latestProduct,
          },
        ];
      });
    },
  },
  extraReducers: (builder) => {
    builder.addCase(hydrateState, (state, action) => {
      state.items = action.payload.wishlist.items;
    });
  },
});

// Export actions
export const {
  addToWishlist,
  removeFromWishlist,
  toggleWishlist,
  clearWishlist,
  syncWishlist,
} = wishlistSlice.actions;

// Selectors
export const selectWishlist = (state) => state.wishlist.items;

export const selectWishlistCount = (state) => state.wishlist.items.length;

export const selectIsInWishlist = (state, id) =>
  state.wishlist.items.some((item) => item.id === String(id));

export default wishlistSlice.reducer;
