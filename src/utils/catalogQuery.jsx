export const CATALOG_SORT_FIELDS = {
  newest: [{ field: "createdAt", direction: "desc" }],
  "price-low": [{ field: "price", direction: "asc" }],
  "price-high": [{ field: "price", direction: "desc" }],
};

const CLIENT_SIDE_SORTS = new Set([
  "newest",
  "rating",
  "name-asc",
  "name-desc",
]);

// Determine whether server-side filtering can be used
export function canUseServerQuery({
  search = "",
  offersOnly = false,
  topRatedOnly = false,
  rating = 0,
  priceSelected = false,
  sort = "",
} = {}) {
  return (
    !search.trim() &&
    !offersOnly &&
    !topRatedOnly &&
    Number(rating) === 0 &&
    !CLIENT_SIDE_SORTS.has(sort) &&
    (!priceSelected || sort === "price-low" || sort === "price-high")
  );
}

export const NO_MATCH = Symbol("no-match");

// Resolve category and collection filters
export function resolveCatalogCategory({
  category = "",
  collection = "",
  collectionCategories = [],
} = {}) {
  if (category) {
    if (collection && !collectionCategories.includes(category)) {
      return NO_MATCH;
    }

    return {
      op: "==",
      field: "category",
      value: category,
    };
  }

  if (collection) {
    return {
      op: "in",
      field: "category",
      value: collectionCategories,
    };
  }

  return null;
}

// Build category and price query conditions
export function buildCatalogQueryPlan({
  categoryPlan = null,
  priceMax = null,
} = {}) {
  const clauses = [];

  if (categoryPlan && categoryPlan !== NO_MATCH) {
    clauses.push({
      type: "where",
      field: categoryPlan.field,
      op: categoryPlan.op,
      value: categoryPlan.value,
    });
  }

  // Price range filtering
  if (priceMax !== null && priceMax !== undefined) {
    const maxPrice = Number(priceMax);

    if (!Number.isFinite(maxPrice) || maxPrice < 0) {
      throw new Error("Invalid maximum price");
    }

    clauses.push({
      type: "where",
      field: "price",
      op: "<=",
      value: maxPrice,
    });
  }

  return clauses;
}

// Build deterministic sorting conditions
export function buildCatalogOrderPlan(sort = "") {
  switch (sort) {
    case "price-low":
      return [
        { field: "price", direction: "asc" },
        { field: "__name__", direction: "asc" },
      ];

    case "price-high":
      return [
        { field: "price", direction: "desc" },
        { field: "__name__", direction: "desc" },
      ];

    default:
      return [{ field: "__name__", direction: "asc" }];
  }
}
