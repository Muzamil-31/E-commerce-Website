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
  const [searchParams, setSearchParams] = useSearchParams();

  const { data: priceLimit = 0 } = useMaxProductPrice();
  const { data: categories = [] } = useCategories();

  const filters = useProductFilters({ priceLimit });

  const catalog = useCatalog({
    priceMax: filters.maxPrice === priceLimit ? null : filters.maxPrice,
    rating: filters.rating,
  });
  const needsCombinedRatings =
    filters.rating > 0 ||
    catalog.sort === "rating" ||
    catalog.topRatedOnly;
  const pageRatingsQuery = useProductsWithRatings(catalog.products, {
    enabled:
      !catalog.isPending && !catalog.isError && !needsCombinedRatings,
  });
  const ratedProducts = needsCombinedRatings
    ? catalog.products
    : pageRatingsQuery.data;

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
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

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
            Showing {products.length} of {total} products
          </p>

          <ProductGrid products={ratedProducts} />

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