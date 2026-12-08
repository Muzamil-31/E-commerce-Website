import { useMemo } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";

import { useRatedProducts } from "../../../hooks/useRatedProducts";
import ProductGrid from "../../products/ProductGrid";
import ProductCardSkeleton from "../../products/ProductCardSkeleton";
import ErrorMessage from "../../common/ErrorMessage";

function ExclusiveOffers() {
  const {
    data: products = [],
    isPending,
    isError,
    refetch,
  } = useRatedProducts();

  // Get products with the highest discounts
  const offerProducts = useMemo(() => {
    return products
      .filter(
        (product) =>
          product.discountPercentage > 0 &&
          product.discountPercentage < 100 &&
          product.stock > 0,
      )
      .sort((a, b) => b.discountPercentage - a.discountPercentage)
      .slice(0, 8);
  }, [products]);

  if (!isPending && !isError && !offerProducts.length) {
    return null;
  }

  return (
    <section className="home-section bg-gray-50">
      <div className="home-container">
        {/* Section Heading */}
        <div className="section-header">
          <p className="section-label">The ShopNest Sale</p>

          <h2 className="section-title">Exclusive Offers</h2>

          <p className="section-description">Discover more. Spend less.</p>
        </div>

        {/* Loading State */}
        {isPending ? (
          <div
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
            role="status"
            aria-label="Loading exclusive offers"
          >
            {Array.from({ length: 8 }, (_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        ) : isError ? (
          <ErrorMessage
            message="Failed to load exclusive offers."
            onRetry={refetch}
          />
        ) : (
          <ProductGrid products={offerProducts} />
        )}

        {/* Explore Offers */}
        <div className="flex justify-center mt-10">
          <Link to="/products?offers=true" className="luxury-outline-button">
            Explore All Offers
            <FiArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default ExclusiveOffers;
