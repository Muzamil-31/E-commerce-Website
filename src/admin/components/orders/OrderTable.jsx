import { formatPrice } from "../../../utils/formatPrice";
import {
  NEXT_ORDER_STATUS,
  requiresPaymentBeforeStatus,
} from "../../../utils/orderStatus";
import { Link } from "react-router-dom";
import OrderStatusBadge from "../../../components/orders/OrderStatusBadge";
function OrderTable({ orders = [], onStatusChange, isUpdating }) {
  return (
    <div
      className="bg-white border border-gray-200
      rounded-xl overflow-x-auto"
    >
      <table className="w-full text-left whitespace-nowrap">
        <thead className="bg-gray-100 text-sm">
          <tr>
            <th className="p-4">Order ID</th>
            <th className="p-4">Customer</th>
            <th className="p-4">Items</th>
            <th className="p-4">Amount</th>
            <th className="p-4">Payment</th>
            <th className="p-4">Status</th>
            <th className="p-4">Date</th>
            <th className="p-4">Action</th>
          </tr>
        </thead>

        <tbody>
          {orders.map((order) => {
            const nextStatus = NEXT_ORDER_STATUS[order.status];

            return (
              <tr
                key={order.id}
                className="border-b border-gray-100
                hover:bg-gray-50"
              >
                {/* Order ID */}
                <td className="p-4 font-medium">
                  #{order.id.slice(0, 8).toUpperCase()}
                </td>

                {/* Customer */}
                <td className="p-4">
                  <p className="font-medium">
                    {order.customer?.fullName ||
                      order.customer?.name ||
                      "Customer"}
                  </p>

                  <p className="text-xs text-gray-500">
                    {order.customer?.email}
                  </p>
                </td>

                {/* Total Items */}
                <td className="p-4">
                  {order.products?.reduce(
                    (total, item) => total + item.quantity,
                    0,
                  ) || 0}
                </td>

                {/* Amount */}
                <td className="p-4 font-semibold">
                  {formatPrice(order.total)}
                </td>

                {/* Payment */}
                <td className="p-4">
                  <span
                    className={`px-3 py-1 rounded-full
                    text-xs ${
                      order.paymentStatus === "Paid"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {order.paymentStatus}
                  </span>
                </td>

                {/* Order Status */}
                <td className="p-4">
                  <OrderStatusBadge status={order.status} />
                </td>

                {/* Date */}
                <td className="p-4 text-sm text-gray-500">
                  {order.createdAt?.toDate().toLocaleDateString("en-IN") || "-"}
                </td>

                {/* Action */}
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/admin/orders/${order.id}`}
                      className="border border-gray-300 px-3 py-2
      rounded-lg text-xs hover:bg-gray-100"
                    >
                      View Details
                    </Link>

                    {nextStatus && (
                      <button
                        onClick={() => onStatusChange(order, nextStatus)}
                        disabled={
                          isUpdating ||
                          requiresPaymentBeforeStatus(order, nextStatus)
                        }
                        className="bg-black text-white px-3 py-2
        rounded-lg text-xs cursor-pointer
        disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Mark as {nextStatus}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {orders.length === 0 && (
        <p className="text-center text-gray-500 py-10">No orders found.</p>
      )}
    </div>
  );
}

export default OrderTable;
