import { useState } from "react";
import { useParams, Link } from "react-router-dom";

import PaymentDetails from "../components/orders/PaymentDetails";

import {
  useAdminOrderById,
  useUpdateOrderStatus,
} from "../hooks/useAdminOrders";

import {
  NEXT_ORDER_STATUS,
  canCancelOrder,
  requiresPaymentBeforeStatus,
} from "../../utils/orderStatus";

import { formatPrice } from "../../utils/formatPrice";

import OrderStatusBadge from "../../components/orders/OrderStatusBadge";
import OrderTimeline from "../../components/orders/OrderTimeline";

import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";

function OrderDetails() {
  const { id } = useParams();

  const [selectedStatus, setSelectedStatus] = useState(null);

  const { data: order, isPending, isError, refetch } = useAdminOrderById(id);

  const updateMutation = useUpdateOrderStatus();

  const handleStatusUpdate = async () => {
    if (!selectedStatus || updateMutation.isPending) return;

    try {
      await updateMutation.mutateAsync({
        id,
        status: selectedStatus,
      });

      setSelectedStatus(null);
    } catch {
      // Error handled by mutation hook
    }
  };

  if (isPending) {
    return <Loader />;
  }

  if (isError || !order) {
    return (
      <ErrorMessage message="Failed to load order details." onRetry={refetch} />
    );
  }

  const customer = order.customer || {};

  const nextStatus = NEXT_ORDER_STATUS[order.status];

  const isCOD = order.paymentMethod === "Cash on Delivery";

  const requiresPayment = requiresPaymentBeforeStatus(order, nextStatus);

  return (
    <section className="space-y-6">
      {/* Header */}
      <div
        className="flex flex-wrap items-center
        justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold">Order Details</h1>

          <p className="text-gray-500 mt-2">View complete order information.</p>
        </div>

        <Link to="/admin/orders" className="text-gray-600 hover:text-black">
          ← Back to Orders
        </Link>
      </div>

      {/* Order Information */}
      <div
        className="bg-white border border-gray-200
        rounded-xl p-6"
      >
        <div
          className="flex flex-wrap items-center
          justify-between gap-4"
        >
          <div>
            <p className="text-sm text-gray-500">Order ID</p>

            <h2 className="text-lg font-bold break-all">{order.id}</h2>

            <p className="text-sm text-gray-500 mt-2">
              {order.createdAt?.toDate().toLocaleString("en-IN") || "-"}
            </p>
          </div>

          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      {/* Order Progress */}
      <OrderTimeline status={order.status} />

      {/* Customer and Shipping Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Customer Details */}
        <div
          className="bg-white border border-gray-200
          rounded-xl p-6 space-y-3"
        >
          <h2 className="text-xl font-bold">Customer Details</h2>

          <p>{customer.fullName || customer.name || "Customer"}</p>

          <p className="text-gray-600 break-all">{customer.email}</p>

          <p className="text-gray-600">{customer.phone}</p>
        </div>

        {/* Shipping Address */}
        <div
          className="bg-white border border-gray-200
          rounded-xl p-6 space-y-3"
        >
          <h2 className="text-xl font-bold">Shipping Address</h2>

          <p>{customer.address}</p>

          <p className="text-gray-600">
            {customer.city}, {customer.state}
          </p>

          <p className="text-gray-600">PIN: {customer.pincode}</p>
        </div>
      </div>

      {/* Ordered Products */}
      <div
        className="bg-white border border-gray-200
        rounded-xl p-6"
      >
        <h2 className="text-xl font-bold mb-6">Ordered Products</h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Quantity</th>
                <th className="p-4">Price</th>
                <th className="p-4">Total</th>
              </tr>
            </thead>

            <tbody>
              {order.products?.map((product) => (
                <tr
                  key={product.productId}
                  className="border-b border-gray-100"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.thumbnail}
                        alt={product.title}
                        loading="lazy"
                        className="w-14 h-14 object-contain
                        rounded-lg bg-gray-100"
                      />

                      <span className="font-medium">{product.title}</span>
                    </div>
                  </td>

                  <td className="p-4">{product.quantity}</td>

                  <td className="p-4 shopnest-price">{formatPrice(product.price)}</td>

                  <td className="p-4 font-semibold">
                    {formatPrice(product.price * product.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end mt-6 gap-6">
          <span className="font-semibold">Total Amount</span>

          <span className="text-xl font-bold">{formatPrice(order.total)}</span>
        </div>
      </div>

      {/* Payment Information */}
      <PaymentDetails order={order} />

      {/* Order Actions */}
      <div className="space-y-3">
        <div className="flex flex-wrap justify-end gap-4">
          {canCancelOrder(order.status, order.paymentStatus) && (
            <button
              onClick={() => setSelectedStatus("Cancelled")}
              disabled={updateMutation.isPending}
              className="border border-red-500 text-red-600
              px-5 py-3 rounded-lg cursor-pointer
              disabled:opacity-50"
            >
              Cancel Order
            </button>
          )}

          {nextStatus && (
            <button
              onClick={() => setSelectedStatus(nextStatus)}
              disabled={updateMutation.isPending || requiresPayment}
              className="bg-black text-white px-5 py-3
              rounded-lg cursor-pointer disabled:opacity-50
              disabled:cursor-not-allowed"
            >
              Mark as {nextStatus}
            </button>
          )}
        </div>

        {/* Payment Warning */}
        {requiresPayment && (
          <p
            className="text-sm text-yellow-700
            bg-yellow-50 border border-yellow-200
            rounded-lg p-3 text-right"
          >
            Verify the online payment before moving this order to {nextStatus}.
          </p>
        )}
      </div>

      {/* Confirmation Modal */}
      {selectedStatus && (
        <div
          className="fixed inset-0 bg-black/50
          z-[100] flex items-center justify-center p-4"
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-order-title"
            className="bg-white shopnest-popup rounded-xl p-6 w-full max-w-md"
          >
            <h2 id="confirm-order-title" className="text-xl font-bold">
              {selectedStatus === "Cancelled"
                ? "Cancel Order"
                : "Update Order Status"}
            </h2>

            <p className="text-gray-600 mt-4">
              Are you sure you want to change the order status to
              <strong> {selectedStatus}</strong>?
            </p>

            {selectedStatus === "Cancelled" && (
              <p className="text-sm text-red-600 mt-3">
                This action cannot be undone.
              </p>
            )}

            {/* COD Payment Confirmation */}
            {selectedStatus === "Delivered" && isCOD && (
              <p className="text-sm text-orange-600 mt-3">
                Confirm that delivery was successful and the COD cash was
                collected. This will mark the order as Delivered and payment as
                Paid.
              </p>
            )}

            {/* Online Payment Information */}
            {selectedStatus === "Delivered" && !isCOD && (
              <p className="text-sm text-green-600 mt-3">
                The online payment is verified. Confirm successful delivery.
              </p>
            )}

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setSelectedStatus(null)}
                disabled={updateMutation.isPending}
                className="border border-gray-300
                px-5 py-2 rounded-lg cursor-pointer"
              >
                Go Back
              </button>

              <button
                onClick={handleStatusUpdate}
                disabled={
                  updateMutation.isPending ||
                  (selectedStatus === nextStatus && requiresPayment)
                }
                className={`text-white px-5 py-2 rounded-lg
                  cursor-pointer disabled:opacity-50 ${
                    selectedStatus === "Cancelled" ? "bg-red-600" : "bg-black"
                  }`}
              >
                {updateMutation.isPending ? "Updating..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default OrderDetails;
