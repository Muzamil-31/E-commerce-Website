import { formatPrice } from "../../../utils/formatPrice";
import PaymentStatusBadge from "../../../components/orders/PaymentStatusBadge";

function PaymentDetails({ order }) {
  const isCOD = order.paymentMethod === "Cash on Delivery";

  return (
    <div
      className="bg-white border border-gray-200
      rounded-xl p-6 space-y-5"
    >
      <h2 className="text-xl font-bold">Payment Details</h2>

      {/* Payment Method */}
      <div className="flex justify-between gap-4">
        <span className="text-gray-500">Payment Method</span>

        <span className="font-semibold">{order.paymentMethod}</span>
      </div>

      {/* Payment Status */}
      <div className="flex justify-between items-center">
        <span className="text-gray-500">Payment Status</span>

        <PaymentStatusBadge status={order.paymentStatus} />
      </div>

      {/* Total Amount */}
      <div className="flex justify-between">
        <span className="text-gray-500">Total Amount</span>

        <span className="text-xl font-bold">{formatPrice(order.total)}</span>
      </div>

      <hr className="border-gray-200" />

      {isCOD &&
        order.paymentStatus === "Pending" &&
        order.status !== "Cancelled" && (
          <p className="text-sm text-gray-500">
            Payment remains Pending until the admin confirms successful
            delivery and cash collection.
          </p>
        )}

      {order.paymentStatus === "Paid" && (
        <div
          className="bg-green-50 text-green-700
          rounded-lg p-3 text-sm"
        >
          Payment verified successfully.
        </div>
      )}

      {order.status === "Cancelled" && (
        <p className="text-sm text-red-600">This order has been cancelled.</p>
      )}

    </div>
  );
}

export default PaymentDetails;
