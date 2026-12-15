import { Link } from "react-router-dom";
import { useWishlist } from "../../hooks/useWishlist";
import { useCart } from "../../hooks/useCart";
import { formatPrice } from "../../utils/formatPrice";
import toast from "react-hot-toast";
import { FiShoppingCart, FiTrash2 } from "react-icons/fi";

function WishlistItem({ product }) {
  const { removeFromWishlist } = useWishlist();
  const { addToCart, cart } = useCart();

  const cartItem = cart.find((item) => item.id === product.id);

  const stockLimitReached = (cartItem?.quantity || 0) >= product.stock;

  // Move product from Wishlist to Cart
  function handleAddToCart() {
    if (stockLimitReached || product.stock <= 0) {
      toast.error("Stock limit reached!");
      return;
    }

    addToCart(product, 1);

    removeFromWishlist(product.id);

    toast.success("Product moved to cart!");
  }

  // Remove from Wishlist
  function handleRemove() {
    removeFromWishlist(product.id);
    toast.success("Removed from wishlist!");
  }

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <Link to={`/products/${product.id}`}>
        <img
          src={product.thumbnail}
          alt={product.title}
          className="w-full h-56 object-contain bg-neutral-100 p-4"
        />
      </Link>

      <div className="p-5">
        <p className="text-sm text-gray-500 capitalize">{product.category}</p>

        <Link
          to={`/products/${product.id}`}
          className="block font-semibold mt-2 truncate hover:underline"
        >
          {product.title}
        </Link>

        <p className="text-xl font-bold mt-3 shopnest-price">{formatPrice(product.price)}</p>

        {/* Move to Cart */}
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={product.stock <= 0 || stockLimitReached}
          className="inline-flex w-full items-center justify-center gap-2 bg-black text-white py-2 rounded-lg mt-4 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiShoppingCart aria-hidden="true" />

          {product.stock <= 0
            ? "Out of Stock"
            : stockLimitReached
              ? "Stock Limit Reached"
              : "Move to Cart"}
        </button>

        {/* Remove from Wishlist */}
        <button
          type="button"
          onClick={handleRemove}
          className="inline-flex w-full items-center justify-center gap-2 text-red-500 text-sm mt-3 hover:underline cursor-pointer"
        >
          <FiTrash2 aria-hidden="true" />
          Remove from Wishlist
        </button>
      </div>
    </div>
  );
}

export default WishlistItem;
