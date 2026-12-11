import { useCatalog } from "../hooks/useCatalog";
import { useCategories, useMaxProductPrice } from "../hooks/useProducts";
import { useProductFilters } from "../hooks/useProductFilters";
import { useSearchParams } from "react-router-dom";

import SEO from "../components/common/SEO";
import ErrorMessage from "../components/common/ErrorMessage";
import ProductGrid from "../components/products/ProductGrid";
import ProductFilter from "../components/products/ProductFilter";
import ProductSort from "../components/products/ProductSort";
import SearchBar from "../components/products/SearchBar";
import Pagination from "../components/common/Pagination";
import Loader from "../components/common/Loader";

import { COLLECTIONS } from "../config/collections";
import { useProductsWithRatings } from "../hooks/useProductsWithRatings";

function Products() {
  const [, setSearchParams] = useSearchParams();

  const { data: priceLimit = 0 } = useMaxProductPrice();
  const { data: categories = [] } = useCategories();

  const filters = useProductFilters({ priceLimit });

  // Catalog data
  const catalog = useCatalog({
    priceMax:
      !filters.priceSelected || filters.debouncedMaxPrice === priceLimit
        ? null
        : filters.debouncedMaxPrice,

    rating: filters.rating,
  });

  const {
    products,
    total,
    isPending,
    isError,
    refetch,
    currentPage,
    totalPages,
    search,
    category,
    sort,
    offersOnly,
    collection,
    topRatedOnly,
  } = catalog;

  // Product filters
  const {
    setSearch,
    setCategory,
    maxPrice,
    setMaxPrice,
    rating,
    setRating,
    setSort,
    resetFilters,
  } = filters;

  // Check whether catalog already contains combined ratings
  const needsCombinedRatings = rating > 0 || sort === "rating" || topRatedOnly;

  // Fetch ratings for visible products
  const pageRatingsQuery = useProductsWithRatings(products, {
    enabled:
      !isPending && !isError && !needsCombinedRatings && products.length > 0,
  });

  // Preserve products if rating enrichment is unavailable
  const ratedProducts =
    needsCombinedRatings ||
    pageRatingsQuery.isPending ||
    pageRatingsQuery.isError
      ? products
      : (pageRatingsQuery.data ?? products);

  // Handle page navigation
  function handlePageChange(page) {
    const nextPage = Math.min(
      Math.max(Math.trunc(Number(page) || 1), 1),
      totalPages,
    );

    if (nextPage === currentPage) {
      return;
    }

    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);

      if (nextPage === 1) {
        params.delete("page");
      } else {
        params.set("page", String(nextPage));
      }

      return params;
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <section className="max-w-7xl mx-auto px-6 py-10">
      {/* SEO */}
      <SEO
        title={category ? category.replaceAll("-", " ") : "All Products"}
        description="Browse the ShopNest product collection and discover electronics, fashion and lifestyle essentials."
      />

      {/* Page Heading */}
      <h1 className="text-3xl font-bold">
        {category
          ? category.replaceAll("-", " ")
          : topRatedOnly
            ? "Top Rated Products"
            : offersOnly
              ? "Exclusive Offers"
              : COLLECTIONS[collection]?.title || "All Products"}
      </h1>

      <p className="text-gray-500 mt-2 mb-8">
        Discover our product collection.
      </p>

      {/* Product Layout */}
      <div className="grid lg:grid-cols-[240px_1fr] gap-8">
        {/* Filters - Always mounted */}
        <ProductFilter
          categories={categories}
          category={category}
          setCategory={setCategory}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          priceLimit={priceLimit}
          rating={rating}
          setRating={setRating}
          resetFilters={resetFilters}
        />

        <div className="min-w-0">
          {/* Search and Sort - Always mounted */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <SearchBar search={search} setSearch={setSearch} />

            <ProductSort sort={sort} setSort={setSort} />
          </div>

          {/* Product Results */}
          <div aria-busy={isPending}>
            {isError ? (
              <ErrorMessage
                message="Failed to load products."
                onRetry={refetch}
              />
            ) : isPending ? (
              <Loader message="Loading products..." />
            ) : (
              <>
                {/* Product Count */}
                <p className="text-sm text-gray-500 mb-5">
                  Showing {products.length} of {total} products
                </p>

                {/* Rating Error Notice */}
                {!needsCombinedRatings &&
                  products.length > 0 &&
                  pageRatingsQuery.isError && (
                    <div className="text-sm text-gray-500 mb-4">
                      Customer ratings unavailable.{" "}
                      <button
                        type="button"
                        onClick={() => pageRatingsQuery.refetch()}
                        className="underline cursor-pointer"
                      >
                        Try again
                      </button>
                    </div>
                  )}

                {/* Product Grid */}
                <ProductGrid products={ratedProducts} />

                {/* Pagination */}
                {totalPages > 1 && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    setCurrentPage={handlePageChange}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Products;
