import { Link } from "react-router-dom";

import { useRatedProducts } from "../../../hooks/useRatedProducts";
import ProductGrid from "../../products/ProductGrid";
import ProductCardSkeleton from "../../products/ProductCardSkeleton";
import ErrorMessage from "../../common/ErrorMessage";

function FeaturedProducts() {
  const {
    data: products = [],
    isPending,
    isError,
    refetch,
  } = useRatedProducts();

  const featuredProducts = [...products]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 8);

  return (
    <section className="max-w-7xl mx-auto px-6 py-14">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold">Featured Products</h2>

        <Link to="/products" className="text-sm font-semibold hover:underline">
          View All
        </Link>
      </div>

      {isPending ? (
        <div
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
          role="status"
          aria-label="Loading featured products"
        >
          {Array.from({ length: 8 }, (_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : isError ? (
        <ErrorMessage message="Failed to load products." onRetry={refetch} />
      ) : (
        <ProductGrid products={featuredProducts} />
      )}
    </section>
  );
}

export default FeaturedProducts;
