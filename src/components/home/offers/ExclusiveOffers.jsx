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
    <section className="bg-gray-50 py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* Section Heading */}
        <div className="text-center mb-10">
          <p className="text-xs tracking-[0.3em] uppercase text-gray-600 mb-3">
            The ShopNest Sale
          </p>

          <h2 className="font-serif text-3xl md:text-5xl">Exclusive Offers</h2>

          <p className="text-gray-600 mt-4">Discover more. Spend less.</p>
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
          <Link
            to="/products?offers=true"
            className="inline-flex items-center justify-center gap-3 border border-black px-8 py-3 text-sm uppercase tracking-wider hover:bg-black hover:text-white transition-colors"
          >
            Explore All Offers
            <FiArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default ExclusiveOffers;
