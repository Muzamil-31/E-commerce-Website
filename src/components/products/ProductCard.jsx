import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/formatPrice";
import { useWishlist } from "../../hooks/useWishlist";
import toast from "react-hot-toast";
import { memo } from "react";
import { FaStar } from "react-icons/fa";
function ProductCard({ product }) {
  const { toggleWishlist, isInWishlist } = useWishlist();

  const saved = isInWishlist(product.id);

  function handleWishlist() {
    toggleWishlist(product);

    toast.success(saved ? "Removed from wishlist!" : "Added to wishlist!");
  }

  return (
    <div className="relative border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition">
      {/* Wishlist Button */}
      <button
        onClick={handleWishlist}
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={saved}
        className={`absolute top-3 right-3 z-10 bg-white w-10 h-10 rounded-full shadow text-2xl cursor-pointer ${
          saved ? "text-red-500" : "text-gray-500"
        }`}
      >
        {saved ? "♥" : "♡"}
      </button>

      <Link to={`/products/${product.id}`}>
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

        <div className="p-4">
          <p className="text-xs text-gray-500 capitalize">{product.category}</p>

          <h3 className="font-semibold text-base line-clamp-2 min-h-12">
            {product.title}
          </h3>

          <div className="flex items-center gap-2 text-sm">
            {product.reviewCount > 0 ? (
              <>
                <FaStar className="text-yellow-500" aria-hidden="true" />

                <span className="font-medium">
                  {Number(product.rating).toFixed(1)}
                </span>

                <span className="text-gray-500">
                  ({product.reviewCount} reviews)
                </span>
              </>
            ) : (
              <span className="text-gray-600">No ratings yet</span>
            )}
          </div>

          <p className="text-xl font-bold mt-3">{formatPrice(product.price)}</p>

          <div className="mt-4 bg-black text-white text-center py-2 rounded-lg hover:bg-gray-800">
            View Product
          </div>
        </div>
      </Link>
    </div>
  );
}

export default memo(ProductCard);
