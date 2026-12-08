import { useMemo } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";

import { useRatedProducts } from "../../../hooks/useRatedProducts";
import ProductGrid from "../../products/ProductGrid";
import ProductCardSkeleton from "../../products/ProductCardSkeleton";
import ErrorMessage from "../../common/ErrorMessage";

function TopRatedProducts() {
  const {
    data: products = [],
    isPending,
    isError,
    ratingsLoading,
    ratingsError,
    refetch,
  } = useRatedProducts();

  // Get highest-rated products
  const topRatedProducts = useMemo(() => {
    return products
      .filter(
        (product) =>
          product.reviewCount > 0 && product.rating >= 4 && product.stock > 0,
      )
      .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
      .slice(0, 8);
  }, [products]);

  const loading = isPending || ratingsLoading;
  const error = isError || ratingsError;

  // Hide section when no eligible products exist
  if (!loading && !error && !topRatedProducts.length) {
    return null;
  }

  return (
    <section className="home-section bg-gray-50">
      <div className="home-container">
        <div className="section-header">
          <p className="section-label">Customer Favorites</p>

          <h2 className="section-title">Top Rated Products</h2>

          <p className="section-description">Loved by our customers.</p>
        </div>

        {/* Product Grid */}
        {error ? (
          <ErrorMessage
            message="Failed to load top rated products."
            onRetry={refetch}
          />
        ) : loading ? (
          <div
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
            role="status"
            aria-label="Loading top rated products"
          >
            {Array.from({ length: 8 }, (_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : (
          <ProductGrid products={topRatedProducts} showTopRatedBadge />
        )}

        {/* Explore Button */}
        <div className="flex justify-center mt-10">
          <Link
            to="/products?topRated=true&sort=rating"
            className="luxury-outline-button"
          >
            Explore Top Rated Products
            <FiArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default TopRatedProducts;
