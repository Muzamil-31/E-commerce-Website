import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/formatPrice";

function OrderSuccess({ order }) {
  return (
    <section
      className="max-w-xl mx-auto
      px-4 py-16 text-center"
    >
      <div
        className="w-20 h-20 rounded-full
        bg-green-100 text-green-600
        flex items-center justify-center
        text-4xl mx-auto mb-6"
      >
        ✓
      </div>

      <h1 className="text-3xl font-bold">Order Placed Successfully!</h1>

      <p className="text-gray-500 mt-3">
        Thank you for shopping with ShopNest.
      </p>

      <div
        className="border border-gray-200
        rounded-xl p-6 mt-8 text-left space-y-4"
      >
        <div>
          <p className="text-sm text-gray-500">Order ID</p>

          <p className="font-semibold break-all">{order.id}</p>
        </div>

        <div className="flex justify-between">
          <span>Order Amount</span>

          <span className="font-bold">{formatPrice(order.total)}</span>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 space-y-3">
          <div className="flex justify-between gap-3">
            <span className="text-gray-500">Payment Method</span>

            <span className="font-semibold">{order.paymentMethod}</span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-gray-500">Payment Status</span>

            <span className="font-semibold text-yellow-600">
              {order.paymentStatus}
            </span>
          </div>

          <p className="text-xs text-gray-500">
            {order.paymentMethod === "Cash on Delivery"
              ? "Pay when your order arrives."
              : "Demo payment selected. No money has been transferred."}
          </p>
        </div>

        <div className="flex justify-between">
          <span>Order Status</span>

          <span
            className="bg-yellow-100
            text-yellow-700 px-3 py-1
            rounded-full text-sm"
          >
            {order.status}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-4 mt-8">
        <Link
          to="/products"
          className="bg-black text-white px-6 py-3 rounded-lg"
        >
          Continue Shopping
        </Link>

        <Link
          to={`/orders/${order.id}`}
          className="border border-gray-300 px-6 py-3
    rounded-lg hover:bg-gray-100"
        >
          View Order
        </Link>
      </div>
      <p className="text-xs text-gray-400 mt-6">
        This is a demonstration order. No real payment or delivery will occur.
      </p>
    </section>
  );
}

export default OrderSuccess;
