import { useMemo } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";

import { useRatedProducts } from "../../../hooks/useRatedProducts";
import { getTimestamp } from "../../../utils/getTimestamp";

import ProductGrid from "../../products/ProductGrid";
import ProductCardSkeleton from "../../products/ProductCardSkeleton";
import ErrorMessage from "../../common/ErrorMessage";

function NewArrivals() {
  const {
    data: products = [],
    isPending,
    isError,
    refetch,
  } = useRatedProducts();

  // Get latest products
  const newProducts = useMemo(() => {
    return products
      .filter(
        (product) => product.stock > 0 && getTimestamp(product.createdAt) > 0,
      )
      .sort((a, b) => getTimestamp(b.createdAt) - getTimestamp(a.createdAt))
      .slice(0, 8);
  }, [products]);

  if (!isPending && !isError && !newProducts.length) {
    return null;
  }

  return (
    <section className="home-section home-container">
      {/* Section Heading */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <p className="section-label">Discover the Latest</p>

          <h2 className="section-title">New Arrivals</h2>

          <p className="section-description">
            Fresh finds. Endless possibilities.
          </p>
        </div>

        <Link
          to="/products?sort=newest"
          className="luxury-outline-button"
        >
          View All
          <FiArrowRight aria-hidden="true" />
        </Link>
      </div>

      {/* Products */}
      {isPending ? (
        <div
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
          role="status"
          aria-label="Loading new arrivals"
        >
          {Array.from({ length: 8 }, (_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : isError ? (
        <ErrorMessage
          message="Failed to load new arrivals."
          onRetry={refetch}
        />
      ) : (
        <ProductGrid products={newProducts} showNewBadge />
      )}
    </section>
  );
}

export default NewArrivals;
