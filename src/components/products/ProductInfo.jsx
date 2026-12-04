import { useState } from "react";
import { formatPrice } from "../../utils/formatPrice";
import QuantitySelector from "../cart/QuantitySelector";
import { useCart } from "../../hooks/useCart";
import { useWishlist } from "../../hooks/useWishlist";
import toast from "react-hot-toast";
import ProductPolicies from "./ProductPolicies";
import { useProductRating } from "../../hooks/useProductRating";
import RatingStars from "./reviews/RatingStars";
function ProductInfo({ product }) {
  const [quantity, setQuantity] = useState(1);

  const { addToCart, cart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const saved = isInWishlist(product.id);
  const {
    averageRating,
    totalReviews,
    isPending: ratingLoading,
    isError: ratingError,
  } = useProductRating(product.id);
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
    toggleWishlist(product);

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

      <div className="flex flex-wrap items-center gap-4 mt-4">
        <div className="flex flex-wrap items-center gap-2 min-h-7">
          {ratingLoading ? (
            <span className="text-sm text-gray-500">Loading ratings...</span>
          ) : ratingError ? (
            <span className="text-sm text-gray-500">Ratings unavailable</span>
          ) : totalReviews > 0 ? (
            <>
              <RatingStars rating={averageRating} />

              <span className="text-sm text-gray-500">
                ({totalReviews} reviews)
              </span>
            </>
          ) : (
            <span className="text-sm text-gray-500">
              No customer ratings yet
            </span>
          )}
        </div>

        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
          {Math.round(product.discountPercentage)}% OFF
        </span>
      </div>

      <h2 className="text-3xl font-bold mt-6">{formatPrice(product.price)}</h2>

      <p className="text-gray-600 leading-relaxed mt-6">
        {product.description}
      </p>

      <p
        className={`mt-5 font-medium ${
          product.stock > 0 ? "text-green-600" : "text-red-600"
        }`}
      >
        {product.stock > 0 ? `${product.stock} items in stock` : "Out of Stock"}
      </p>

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

      <p className="font-semibold mt-5">
        Total: {formatPrice(product.price * (product.stock > 0 ? quantity : 0))}
      </p>

      {/* Add to Cart */}
      <button
        onClick={handleAddToCart}
        disabled={product.stock <= 0}
        className="w-full bg-black text-white py-3 rounded-lg mt-6 hover:bg-gray-800 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
      >
        {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
      </button>

      {/* Wishlist */}
      <button
        onClick={handleWishlist}
        className="w-full border border-gray-300 py-3 rounded-lg mt-3 hover:bg-gray-100 cursor-pointer"
      >
        {saved ? "♥ Remove from Wishlist" : "♡ Add to Wishlist"}
      </button>

      <div className="border-t border-gray-200 mt-8 pt-6 space-y-3 text-sm text-gray-600">
        <ProductPolicies product={product} />
      </div>
    </div>
  );
}

export default ProductInfo;
