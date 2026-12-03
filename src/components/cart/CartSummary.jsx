import { Link } from "react-router-dom";
import { useCart } from "../../hooks/useCart";
import { formatPrice } from "../../utils/formatPrice";

function CartSummary() {
  const { cartTotal, cartCount } = useCart();

  const shipping = 0;
  const total = cartTotal + shipping;

  return (
    <div className="border border-gray-200 rounded-xl p-6">
      <h2 className="text-xl font-bold mb-6">Order Summary</h2>

      <div className="space-y-4">
        <div className="flex justify-between">
          <span className="text-gray-500">Items</span>
          <span>{cartCount}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-500">Subtotal</span>
          <span>{formatPrice(cartTotal)}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-500">Shipping</span>
          <span className="text-green-600">Free</span>
        </div>

        <div className="border-t border-gray-200 pt-4 flex justify-between font-bold text-lg">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>

      <Link
        to="/checkout"
        className="block text-center bg-black text-white py-3 rounded-lg mt-6 hover:bg-gray-800"
      >
        Proceed to Checkout
      </Link>

      <Link
        to="/products"
        className="block text-center text-sm text-gray-500 mt-4 hover:underline"
      >
        Continue Shopping
      </Link>
    </div>
  );
}

export default CartSummary;
