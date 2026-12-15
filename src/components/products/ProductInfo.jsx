import { useMemo, useState } from "react";
import { formatPrice } from "../../utils/formatPrice";
import QuantitySelector from "../cart/QuantitySelector";
import { useCart } from "../../hooks/useCart";
import { useWishlistProduct } from "../../hooks/useWishlist";
import toast from "react-hot-toast";
import ProductPolicies from "./ProductPolicies";
import { useProductReviews } from "../../hooks/useReviews";
import { calculateRating } from "../../utils/calculateRating";
import RatingStars from "./reviews/RatingStars";
import { FiShoppingCart, FiHeart } from "react-icons/fi";
import { FaHeart } from "react-icons/fa";

function ProductInfo({ product }) {
  const [quantity, setQuantity] = useState(1);

  const { addToCart, cart } = useCart();

  const { toggleWishlist, isInWishlist: saved } = useWishlistProduct(product);

  // Discount Calculation
  const discount = Number(product.discountPercentage) || 0;

  const hasDiscount = discount > 0 && discount < 100;

  const originalPrice = hasDiscount
    ? product.price / (1 - discount / 100)
    : product.price;

  // Customer Reviews
  const {
    data: approvedReviews,
    isPending: ratingLoading,
    isError: ratingError,
  } = useProductReviews(product.id);

  // Combined Rating
  const ratingSummary = useMemo(
    () => calculateRating(approvedReviews, product.reviews),
    [approvedReviews, product.reviews],
  );

  const originalRating = Number(product.rating) || 0;

  // Add to Cart
  function handleAddToCart() {
    const existing = cart.find((item) => item.id === product.id);

    const currentQuantity = existing?.quantity || 0;

    if (currentQuantity + quantity > product.stock) {
      toast.error("Stock limit reached!");
      return;
    }

    addToCart(product, quantity);
    toast.success("Product added to cart!");
  }

  // Add or Remove Wishlist
  function handleWishlist() {
    toggleWishlist();

    toast.success(saved ? "Removed from wishlist!" : "Added to wishlist!");
  }

  return (
    <div>
      <p className="text-gray-500 uppercase text-sm tracking-wider">
        {product.category}
      </p>

      <h1 className="text-4xl font-bold mt-3">{product.title}</h1>

      <p className="text-gray-500 mt-3">
        Brand: {product.brand || "Not specified"}
      </p>

      {/* Product Rating */}
      <div className="flex flex-wrap items-center gap-2 min-h-7 mt-4">
        {/* Display available ratings independently */}
        {ratingSummary.totalReviews > 0 && (
          <>
            <RatingStars rating={ratingSummary.averageRating} />

            <span className="text-sm text-gray-500">
              {ratingSummary.totalReviews}
              {ratingLoading || ratingError ? " available reviews" : " reviews"}
            </span>
          </>
        )}

        {/* Stored Rating Fallback */}
        {ratingSummary.totalReviews === 0 && originalRating > 0 && (
          <span className="text-sm text-gray-500">
            Product rating: {originalRating.toFixed(1)}/5
          </span>
        )}

        {/* Customer Review Loading */}
        {ratingLoading && (
          <span className="text-sm text-gray-500">
            Loading customer reviews...
          </span>
        )}

        {/* Customer Review Error */}
        {ratingError && (
          <span className="text-sm text-gray-500">
            Customer reviews unavailable
          </span>
        )}

        {/* No Ratings */}
        {!ratingLoading &&
          !ratingError &&
          ratingSummary.totalReviews === 0 &&
          originalRating === 0 && (
            <span className="text-sm text-gray-500">No ratings yet</span>
          )}
      </div>

      {/* Product Price */}
      <div className="mt-6">
        {/* Original Price and Discount */}
        {hasDiscount && (
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <span className="text-lg text-gray-500 line-through">
              {formatPrice(originalPrice)}
            </span>

            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
              {Math.round(discount)}% OFF
            </span>
          </div>
        )}

        {/* Discounted Price */}
        <p className="text-3xl font-bold text-black shopnest-price">
          {formatPrice(product.price)}
        </p>
      </div>

      {/* Product Description */}
      <p className="text-gray-600 leading-relaxed mt-6">
        {product.description}
      </p>

      {/* Stock Status */}
      <p
        className={`mt-5 font-medium ${
          product.stock > 0 ? "text-green-600" : "text-red-600"
        }`}
      >
        {product.stock > 0 ? `${product.stock} items in stock` : "Out of Stock"}
      </p>

      {/* Quantity Selector */}
      {product.stock > 0 && (
        <div className="mt-6">
          <p className="font-semibold mb-3">Quantity</p>

          <QuantitySelector
            quantity={quantity}
            setQuantity={setQuantity}
            stock={product.stock}
          />
        </div>
      )}

      {/* Total Price */}
      <p className="font-semibold mt-5">
        Total: {formatPrice(product.price * (product.stock > 0 ? quantity : 0))}
      </p>

      {/* Add to Cart */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={product.stock <= 0}
        className="w-full flex items-center justify-center gap-2 bg-black text-white py-3 rounded-lg mt-6 hover:bg-gray-800 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
      >
        <FiShoppingCart size={20} aria-hidden="true" />

        {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
      </button>

      {/* Wishlist */}
      <button
        type="button"
        onClick={handleWishlist}
        aria-pressed={saved}
        className="w-full flex items-center justify-center gap-2 border border-gray-300 py-3 rounded-lg mt-3 hover:bg-gray-100 cursor-pointer"
      >
        {saved ? (
          <FaHeart size={20} className="text-red-500" aria-hidden="true" />
        ) : (
          <FiHeart size={20} aria-hidden="true" />
        )}

        {saved ? "Remove from Wishlist" : "Add to Wishlist"}
      </button>

      {/* Product Policies */}
      <div className="border-t border-gray-200 mt-8 pt-6 space-y-3 text-sm text-gray-600">
        <ProductPolicies product={product} />
      </div>
    </div>
  );
}

export default ProductInfo;
