import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";

import { useNewArrivals } from "../../../hooks/useFeaturedProducts";

import ProductGrid from "../../products/ProductGrid";
import ProductCardSkeleton from "../../products/ProductCardSkeleton";
import ErrorMessage from "../../common/ErrorMessage";

function NewArrivals() {
  const {
    data: newProducts = [],
    isPending,
    isError,
    refetch,
  } = useNewArrivals();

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
