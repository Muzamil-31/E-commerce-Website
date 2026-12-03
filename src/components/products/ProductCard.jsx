import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/formatPrice";
import { useWishlist } from "../../hooks/useWishlist";
import toast from "react-hot-toast";
import { memo } from "react";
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
        <div className="aspect-square w-full overflow-hidden bg-gray-100">
          <img
            src={product.thumbnail}
            alt={product.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain"
          />

          <span className="absolute top-3 left-3 bg-black text-white text-xs px-3 py-1 rounded-full">
            {Math.round(product.discountPercentage)}% OFF
          </span>
        </div>

        <div className="p-4">
          <p className="text-xs text-gray-500 capitalize">{product.category}</p>

          <h3 className="font-semibold mt-2 truncate">{product.title}</h3>

          <p className="text-sm text-gray-500 mt-2">
            Rating: {product.rating} / 5
          </p>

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
