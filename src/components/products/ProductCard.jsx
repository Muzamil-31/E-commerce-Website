import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/formatPrice";
import { useWishlistProduct } from "../../hooks/useWishlist";
import toast from "react-hot-toast";
import { memo } from "react";
import { FaStar } from "react-icons/fa";
import { FiHeart } from "react-icons/fi";
import { FaHeart } from "react-icons/fa";
function ProductCard({
  product,
  showNewBadge = false,
  showTopRatedBadge = false,
}) {
  const { toggleWishlist, isInWishlist: saved } = useWishlistProduct(product);

  const discount = Number(product.discountPercentage) || 0;

  const hasDiscount = discount > 0 && discount < 100;

  const originalPrice = hasDiscount
    ? product.price / (1 - discount / 100)
    : product.price;
  const originalRating = Number(product.originalRating ?? product.rating) || 0;
  const customerReviewCount =
    product.customerReviewCount ?? product.reviewCount ?? 0;
  const sampleReviewCount = product.sampleReviewCount ?? 0;

  function handleWishlist() {
    toggleWishlist();

    toast.success(saved ? "Removed from wishlist!" : "Added to wishlist!");
  }

  return (
    <div className="relative h-full flex flex-col border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow">
      {/* New Arrival Badge */}
      {/* Product Badge */}
      {(showNewBadge || showTopRatedBadge) && (
        <span className="absolute top-3 left-3 z-10 bg-black text-white text-[10px] font-medium tracking-wider px-3 py-1.5">
          {showTopRatedBadge ? "TOP RATED" : "NEW"}
        </span>
      )}
      {/* Wishlist Button */}
      <button
        type="button"
        onClick={handleWishlist}
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={saved}
        className={`absolute top-3 right-3 z-10 bg-white w-10 h-10 rounded-full shadow text-2xl cursor-pointer flex items-center justify-center ${
          saved ? "text-red-500" : "text-gray-500"
        }`}
      >
        {saved ? (
          <FaHeart size={20} aria-hidden="true" />
        ) : (
          <FiHeart size={20} aria-hidden="true" />
        )}
      </button>

      <Link to={`/products/${product.id}`} className="flex flex-col flex-1">
        {/* Product Image */}
        <div className="relative aspect-square bg-gray-100 overflow-hidden">
          <img
            src={product.thumbnail}
            alt=""
            loading="lazy"
            decoding="async"
            width={300}
            height={300}
            className="w-full h-full object-contain transition-transform duration-300 hover:scale-105 motion-reduce:transform-none"
          />
        </div>

        {/* Product Content */}
        <div className="p-4 flex flex-col flex-1">
          <p className="text-xs text-gray-500 capitalize">{product.category}</p>

          <h3 className="font-semibold text-base line-clamp-2 min-h-12">
            {product.title}
          </h3>

          {/* Product Rating */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm min-h-6">
            {product.ratingLoading ? (
              <span className="text-gray-500">Loading reviews...</span>
            ) : product.reviewCount > 0 ? (
              <>
                <FaStar className="text-yellow-500" aria-hidden="true" />

                <span className="font-medium">
                  {Number(product.rating).toFixed(1)}
                </span>

                <span className="text-gray-500">
                  {sampleReviewCount > 0
                    ? `(${customerReviewCount} customer, ${sampleReviewCount} sample)`
                    : `(${customerReviewCount} customer reviews)`}
                </span>
                {sampleReviewCount === 0 && originalRating > 0 && (
                  <span className="text-xs text-gray-500">
                    Product rating: {originalRating.toFixed(1)}
                  </span>
                )}
              </>
            ) : originalRating > 0 ? (
              <>
                <FaStar className="text-yellow-500" aria-hidden="true" />
                <span className="font-medium">
                  {originalRating.toFixed(1)}
                </span>
                <span className="text-gray-500">Product rating</span>
              </>
            ) : (
              <span className="text-gray-600">No ratings yet</span>
            )}
          </div>

          {/* Product Price */}
          <div className="mt-3">
            {/* Original Price and Discount */}
            <div className="flex items-center flex-wrap gap-2 min-h-6">
              {hasDiscount && (
                <>
                  <span className="text-sm text-gray-500 line-through">
                    {formatPrice(originalPrice)}
                  </span>

                  <span className="text-xs text-green-700 font-semibold">
                    {Math.round(discount)}% OFF
                  </span>
                </>
              )}
            </div>

            {/* Discounted Price */}
            <p className="text-xl font-bold text-black">
              {formatPrice(product.price)}
            </p>
          </div>

          {/* View Product */}
          <div className="mt-auto pt-4">
            <div className="bg-black text-white text-center py-2 rounded-lg hover:bg-gray-800 transition-colors">
              View Product
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}

export default memo(ProductCard);
