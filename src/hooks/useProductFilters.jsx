import { useState, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { getTimestamp } from "../utils/getTimestamp";
import { COLLECTIONS } from "../config/collections";
export function useProductFilters(products = []) {
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get("category") || "";
  const search = searchParams.get("search") || "";
  const sort = searchParams.get("sort") || "";
  const offersOnly = searchParams.get("offers") === "true";
  const collection = searchParams.get("collection") || "";
  const topRatedOnly = searchParams.get("topRated") === "true";

  const [rating, setRating] = useState(0);

  const setSort = useCallback(
    (value) => {
      setSearchParams((previous) => {
        const params = new URLSearchParams(previous);

        if (value) {
          params.set("sort", value);
        } else {
          params.delete("sort");
        }

        return params;
      });
    },
    [setSearchParams],
  );
  const [selectedPrice, setMaxPrice] = useState(null);

  // Update search parameter
  const setSearch = useCallback(
    (value) => {
      setSearchParams(
        (previous) => {
          const params = new URLSearchParams(previous);

          if (value) {
            params.set("search", value);
          } else {
            params.delete("search");
          }

          return params;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  // Calculate maximum price
  const priceLimit = useMemo(() => {
    return Math.ceil(Math.max(0, ...products.map((product) => product.price)));
  }, [products]);

  const maxPrice = selectedPrice ?? priceLimit;

  // Category selection
  const setCategory = useCallback(
    (value) => {
      setSearchParams((previous) => {
        const params = new URLSearchParams(previous);

        if (value) {
          params.set("category", value);
        } else {
          params.delete("category");
        }

        return params;
      });
    },
    [setSearchParams],
  );

  // Search, filtering and sorting
  const sortedProducts = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    const filteredProducts = products.filter((product) => {
      //matchesCollection
      const matchesCollection =
        !COLLECTIONS[collection] ||
        COLLECTIONS[collection].categories.includes(product.category);
      //matchesOffers
      const matchesOffers =
        !offersOnly ||
        (product.discountPercentage > 0 &&
          product.discountPercentage < 100 &&
          product.stock > 0);
      const matchesSearch =
        (product.title || "").toLowerCase().includes(searchText) ||
        (product.category || "").toLowerCase().includes(searchText) ||
        (product.brand || "").toLowerCase().includes(searchText);

      const matchesCategory = !category || product.category === category;

      const matchesPrice = product.price <= maxPrice;

      const matchesRating =
        Number(rating) === 0 ||
        (product.reviewCount > 0 && product.rating >= Number(rating));
      const matchesTopRated =
        !topRatedOnly ||
        (product.reviewCount > 0 && product.rating >= 4 && product.stock > 0);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPrice &&
        matchesRating &&
        matchesOffers &&
        matchesCollection &&
        matchesTopRated
      );
    });

    // Sort products
    return filteredProducts.sort((a, b) => {
      switch (sort) {
        case "newest":
          return getTimestamp(b.createdAt) - getTimestamp(a.createdAt);
        case "price-low":
          return a.price - b.price;

        case "price-high":
          return b.price - a.price;

        case "rating":
          return b.rating - a.rating;

        case "name-asc":
          return a.title.localeCompare(b.title);

        case "name-desc":
          return b.title.localeCompare(a.title);

        default:
          return 0;
      }
    });
  }, [
    products,
    search,
    category,
    maxPrice,
    rating,
    sort,
    offersOnly,
    collection,
    topRatedOnly,
  ]);

  // Reset all filters
  const resetFilters = useCallback(() => {
    setSearchParams({});
    setMaxPrice(null);
    setRating(0);
  }, [setSearchParams]);

  return {
    search,
    setSearch,
    category,
    setCategory,
    maxPrice,
    setMaxPrice,
    priceLimit,
    rating,
    setRating,
    sort,
    setSort,
    sortedProducts,
    resetFilters,
    offersOnly,
    collection,
    topRatedOnly,
  };
}
