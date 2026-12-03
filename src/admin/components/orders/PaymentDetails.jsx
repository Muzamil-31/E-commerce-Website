import { useState } from "react";

import { formatPrice } from "../../../utils/formatPrice";
import PaymentStatusBadge from "../../../components/orders/PaymentStatusBadge";
import { useConfirmPayment } from "../../hooks/useAdminOrders";

function PaymentDetails({ order }) {
  const [showConfirm, setShowConfirm] = useState(false);

  const { mutateAsync, isPending } = useConfirmPayment();

  const isCOD = order.paymentMethod === "Cash on Delivery";

  const canConfirm =
    ["UPI", "Bank Account Transfer"].includes(order.paymentMethod) &&
    order.paymentStatus === "Pending" &&
    ["Placed", "Confirmed", "Processing"].includes(order.status);

  const handleConfirm = async () => {
    try {
      await mutateAsync(order.id);

      setShowConfirm(false);
    } catch {
      // Error handled by mutation hook
    }
  };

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

      {/* Payment Confirmation */}
      {canConfirm && !showConfirm && (
        <button
          onClick={() => setShowConfirm(true)}
          className="w-full bg-black text-white
          py-3 rounded-lg cursor-pointer"
        >
          Confirm Demo Payment
        </button>
      )}

      {/* Confirmation Section */}
      {canConfirm && showConfirm && (
        <div
          className="bg-gray-50 rounded-lg
          p-4 space-y-4"
        >
          <h3 className="font-semibold">Confirm Payment?</h3>

          <p className="text-sm text-gray-500">
            This will mark the demonstration payment as Paid.
          </p>

          <div className="flex gap-3">
            <button
              onClick={handleConfirm}
              disabled={isPending}
              className="flex-1 bg-green-600
              text-white py-2 rounded-lg
              disabled:opacity-50"
            >
              {isPending ? "Confirming..." : "Confirm"}
            </button>

            <button
              onClick={() => setShowConfirm(false)}
              disabled={isPending}
              className="flex-1 border border-gray-300
              py-2 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {isCOD &&
        order.paymentStatus === "Pending" &&
        order.status !== "Cancelled" && (
          <p className="text-sm text-gray-500">
            Payment will be marked as Paid when the order is delivered.
          </p>
        )}

      {order.paymentStatus === "Paid" && (
        <div
          className="bg-green-50 text-green-700
          rounded-lg p-3 text-sm"
        >
          Demo payment confirmed successfully.
        </div>
      )}

      {order.status === "Cancelled" && (
        <p className="text-sm text-red-600">This order has been cancelled.</p>
      )}

      <p className="text-xs text-gray-400">
        Demonstration payment only. No actual money is processed.
      </p>
    </div>
  );
}

export default PaymentDetails;
