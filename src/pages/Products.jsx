import { useEffect } from "react";

import { useRatedProducts } from "../hooks/useRatedProducts";
import { useCategories } from "../hooks/useProducts";
import { useProductFilters } from "../hooks/useProductFilters";
import { usePagination } from "../hooks/usePagination";
import SEO from "../components/common/SEO";
import ErrorMessage from "../components/common/ErrorMessage";
import ProductGrid from "../components/products/ProductGrid";
import ProductFilter from "../components/products/ProductFilter";
import ProductSort from "../components/products/ProductSort";
import SearchBar from "../components/products/SearchBar";
import Pagination from "../components/common/Pagination";
import Loader from "../components/common/Loader";
import { COLLECTIONS } from "../config/collections";
function Products() {
  const {
    data: products = [],
    isPending,
    isError,
    refetch,
  } = useRatedProducts();

  const { data: categories = [] } = useCategories();

  const {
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
  } = useProductFilters(products);

  const { currentPage, setCurrentPage, totalPages, paginatedItems } =
    usePagination(sortedProducts, 12);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    category,
    maxPrice,
    rating,
    sort,
    offersOnly,
    collection,
    topRatedOnly,
    setCurrentPage,
  ]);

  function handlePageChange(page) {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (isPending) {
    return <Loader message="Loading products..." />;
  }

  if (isError) {
    return (
      <ErrorMessage message="Failed to load products." onRetry={refetch} />
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-6 py-10">
      <SEO
        title={category ? category.replaceAll("-", " ") : "All Products"}
        description="Browse the ShopNest product collection and discover electronics, fashion and lifestyle essentials."
      />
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

      <div className="grid lg:grid-cols-[240px_1fr] gap-8">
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
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <SearchBar search={search} setSearch={setSearch} />

            <ProductSort sort={sort} setSort={setSort} />
          </div>

          <p className="text-sm text-gray-500 mb-5">
            Showing {paginatedItems.length} of {sortedProducts.length} products
          </p>

          <ProductGrid products={paginatedItems} />

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            setCurrentPage={handlePageChange}
          />
        </div>
      </div>
    </section>
  );
}

export default Products;
