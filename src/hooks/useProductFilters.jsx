import { useState, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";

export function useProductFilters(products = []) {
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get("category") || "";

  const [search, setSearch] = useState("");
  const [rating, setRating] = useState(0);
  const [sort, setSort] = useState("");
  const [selectedPrice, setMaxPrice] = useState(null);

  // Calculate maximum price
  const priceLimit = useMemo(() => {
    return Math.ceil(Math.max(0, ...products.map((product) => product.price)));
  }, [products]);

  const maxPrice = selectedPrice ?? priceLimit;

  // Category selection
  const setCategory = useCallback(
    (value) => {
      setSearchParams(value ? { category: value } : {});
    },
    [setSearchParams],
  );

  // Search, filtering and sorting
  const sortedProducts = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    const filteredProducts = products.filter((product) => {
      const matchesSearch =
        product.title.toLowerCase().includes(searchText) ||
        product.category.toLowerCase().includes(searchText) ||
        (product.brand || "").toLowerCase().includes(searchText);

      const matchesCategory = !category || product.category === category;

      const matchesPrice = product.price <= maxPrice;

      // Filter using approved customer ratings
      const matchesRating =
        Number(rating) === 0 ||
        (product.reviewCount > 0 && product.rating >= Number(rating));

      return matchesSearch && matchesCategory && matchesPrice && matchesRating;
    });

    // Sort filtered products
    return filteredProducts.sort((a, b) => {
      switch (sort) {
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
  }, [products, search, category, maxPrice, rating, sort]);

  // Reset filters
  const resetFilters = useCallback(() => {
    setSearch("");
    setCategory("");
    setMaxPrice(null);
    setRating(0);
    setSort("");
  }, [setCategory]);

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
  };
}
