import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";

import { useTopRatedProducts } from "../../../hooks/useTopRatedProducts";
import ProductGrid from "../../products/ProductGrid";
import ProductCardSkeleton from "../../products/ProductCardSkeleton";
import ErrorMessage from "../../common/ErrorMessage";

function TopRatedProducts() {
  const {
    data: topRatedProducts = [],
    isPending,
    isError,
    refetch,
  } = useTopRatedProducts();

  const loading = isPending;
  const error = isError;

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
