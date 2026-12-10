// Pure product filtering/sorting logic for the catalog.
//
// This is an exact port of the filtering and sorting that previously lived in
// `useProductFilters` (client-side path). It is kept framework-free and
// extension-free so Node's built-in test runner can exercise it directly.
//
// IMPORTANT: the search/filters below intentionally operate on the FULL
// product list. Firestore has no substring search, so search results must
// keep covering the entire catalog; callers guarantee the full list is
// passed in whenever a search term or a non-database filter is active.

function toTimestampMillis(value) {
  if (!value) return 0;

  if (typeof value.toMillis === "function") {
    return value.toMillis();
  }

  if (typeof value.seconds === "number") {
    return value.seconds * 1000;
  }

  const timestamp = new Date(value).getTime();

  return Number.isFinite(timestamp) ? timestamp : 0;
}

function matchesProduct(product, filters, collections) {
  const {
    search = "",
    category = "",
    maxPrice = null,
    rating = 0,
    offersOnly = false,
    collection = "",
    topRatedOnly = false,
  } = filters;

  const searchText = search.trim().toLowerCase();

  const matchesCollection =
    !collections[collection] ||
    collections[collection].categories.includes(product.category);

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

  const matchesPrice =
    maxPrice === null || maxPrice === undefined || product.price <= maxPrice;

  const hasRating =
    product.reviewCount > 0 || Number(product.originalRating) > 0;
  const ratingValue =
    Number(product.rating) || Number(product.originalRating) || 0;

  const matchesRating =
    Number(rating) === 0 || (hasRating && ratingValue >= Number(rating));

  const matchesTopRated =
    !topRatedOnly || (hasRating && ratingValue >= 4 && product.stock > 0);

  return (
    matchesSearch &&
    matchesCategory &&
    matchesPrice &&
    matchesRating &&
    matchesOffers &&
    matchesCollection &&
    matchesTopRated
  );
}

export function filterProducts(products = [], filters = {}, collections = {}) {
  return products.filter((product) =>
    matchesProduct(product, filters, collections),
  );
}

export function sortProducts(products = [], sort = "") {
  return [...products].sort((a, b) => {
    switch (sort) {
      case "newest":
        return toTimestampMillis(b.createdAt) - toTimestampMillis(a.createdAt);

      case "price-low":
        return Number(a.price) - Number(b.price);

      case "price-high":
        return Number(b.price) - Number(a.price);

      case "rating":
        return Number(b.rating) - Number(a.rating);

      case "name-asc":
        return a.title.localeCompare(b.title);

      case "name-desc":
        return b.title.localeCompare(a.title);

      default:
        return 0;
    }
  });
}

export function filterAndSortProducts(
  products = [],
  filters = {},
  collections = {},
) {
  return sortProducts(
    filterProducts(products, filters, collections),
    filters.sort,
  );
}
