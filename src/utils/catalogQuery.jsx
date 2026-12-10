// Pure catalog query-planning helpers.
//
// These functions describe which Firestore `where` / `orderBy` clauses a
// catalog page needs WITHOUT importing the Firestore SDK, so the plan is
// unit-testable in plain Node.js and the SDK mapping stays in one place
// (`src/services/productService.jsx`).

// `name-asc`, `name-desc` and `rating` stay client-side because their ordering
// is derived or locale-aware. `newest` also stays client-side so products
// without a createdAt field retain the existing zero-timestamp ordering.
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

// Whether a given filter state can be answered entirely by a server-side
// query (single equality on category, single range on price, deterministic
// orderBy). Everything else needs the full-catalog client-side path so that
// search and client-derived filters/sorts stay exact across the whole catalog.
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

// Reduce the category + collection filters into a single category clause.
// - category only      -> where("category", "==", category)
// - collection only    -> where("category", "in", [...categories])
// - both               -> the category must belong to the collection, so the
//                         result is either the category clause or NO_MATCH
//                         (exactly like the previous client-side AND filter)
export function resolveCatalogCategory({
  category = "",
  collection = "",
  collectionCategories = [],
} = {}) {
  if (category) {
    if (collection && !collectionCategories.includes(category)) {
      return NO_MATCH;
    }

    return { op: "==", field: "category", value: category };
  }

  if (collection) {
    return { op: "in", field: "category", value: collectionCategories };
  }

  return null;
}

// Equality + inequality clauses for a catalog query.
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

  if (priceMax !== null && priceMax !== undefined) {
    clauses.push({ type: "where", field: "price", op: "<=", value: priceMax });
  }

  return clauses;
}

// orderBy plan; the `__name__` tiebreaker keeps cursor pagination
// deterministic and mirrors the previous stable client-side sort (ties kept
// the REST document-id order).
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
