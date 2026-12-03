import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/formatPrice";

import OrderStatusBadge from "./OrderStatusBadge";
import OrderTimeline from "./OrderTimeline";

function OrderCard({ order }) {
  return (
    <div
      className="bg-white border border-gray-200
      rounded-xl p-6 space-y-5"
    >
      {/* Order Header */}
      <div
        className="flex flex-wrap items-center
        justify-between gap-4"
      >
        <div>
          <h2 className="font-bold">
            Order #{order.id.slice(0, 8).toUpperCase()}
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            {order.createdAt?.toDate().toLocaleDateString("en-IN") || "-"}
          </p>
        </div>

        <OrderStatusBadge status={order.status} />
      </div>

      <hr className="border-gray-200" />

      {/* Ordered Products */}
      <div className="space-y-4">
        {order.products?.map((product) => (
          <div key={product.productId} className="flex items-center gap-4">
            <img
              src={product.thumbnail}
              alt={product.title}
              loading="lazy"
              className="w-20 h-20 object-contain
              bg-gray-100 rounded-lg"
            />

            <div className="flex-1">
              <h3 className="font-semibold">{product.title}</h3>

              <p className="text-sm text-gray-500">
                Quantity: {product.quantity}
              </p>
            </div>

            <p className="font-semibold">
              {formatPrice(product.price * product.quantity)}
            </p>
          </div>
        ))}
      </div>

      {/* Order Tracking */}
      <OrderTimeline status={order.status} />

      {/* Order Footer */}
      <div
        className="flex flex-wrap items-center
        justify-between gap-4"
      >
        <div>
          <p className="text-sm text-gray-500">Total Amount</p>

          <p className="text-xl font-bold">{formatPrice(order.total)}</p>
        </div>

        <Link
          to={`/orders/${order.id}`}
          className="bg-black text-white px-5 py-3
          rounded-lg text-sm"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}

export default OrderCard;
