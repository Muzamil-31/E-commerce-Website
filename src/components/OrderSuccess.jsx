import { Link } from "react-router-dom";
import { formatPrice } from "../utils/formatPrice";

function OrderSuccess({ order }) {
  return (
    <section className="max-w-xl mx-auto px-6 py-20 text-center">
      <div className="w-20 h-20 rounded-full bg-green-100 text-green-600 text-4xl flex items-center justify-center mx-auto">
        ✓
      </div>

      <h1 className="text-3xl font-bold mt-6">Order Placed Successfully!</h1>

      <p className="text-gray-500 mt-3">
        Thank you for shopping with ShopNest.
      </p>

      <div className="border border-gray-200 rounded-xl p-6 mt-8 space-y-4">
        <div className="flex justify-between">
          <span>Order ID</span>
          <strong>{order.id}</strong>
        </div>

        <div className="flex justify-between">
          <span>Payment Method</span>
          <strong>Cash on Delivery</strong>
        </div>

        <div className="flex justify-between">
          <span>Total Amount</span>
          <strong>{formatPrice(order.total)}</strong>
        </div>
      </div>

      <p className="text-sm text-gray-500 mt-4">
        This is a demonstration order. No payment or delivery will take place.
      </p>

      <Link
        to="/products"
        className="inline-block bg-black text-white px-8 py-3 rounded-lg mt-8"
      >
        Continue Shopping
      </Link>
    </section>
  );
}

export default OrderSuccess;
