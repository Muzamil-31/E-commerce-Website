import { useParams, Link } from "react-router-dom";
import ResumePaymentButton from "../components/checkout/ResumePaymentButton";
import { useMyOrderById } from "../hooks/useOrders";
import { formatPrice } from "../utils/formatPrice";
import SEO from "../components/common/SEO";
import OrderTimeline from "../components/orders/OrderTimeline";
import OrderStatusBadge from "../components/orders/OrderStatusBadge";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";

function MyOrderDetails() {
  const { id } = useParams();

  const { data: order, isPending, isError, refetch } = useMyOrderById(id);

  if (isPending) {
    return <Loader />;
  }

  if (isError) {
    return (
      <ErrorMessage message="Unable to load this order." onRetry={refetch} />
    );
  }

  const customer = order.customer || {};

  return (
    <section
      className="max-w-5xl mx-auto
      px-4 py-10 space-y-6"
    >
      <SEO title="Order Details" noIndex />
      {/* Header */}
      <div
        className="flex flex-wrap items-center
        justify-between gap-4"
      >
        <h1 className="text-3xl font-bold"><ResumePaymentButton order={order} />Order Details</h1>

        <Link to="/orders" className="text-gray-600 hover:text-black">
          ← Back to My Orders
        </Link>
      </div>

      {/* Order Information */}
      <div
        className="border border-gray-200
        rounded-xl p-6"
      >
        <div
          className="flex flex-wrap items-center
          justify-between gap-4"
        >
          <div>
            <p className="text-sm text-gray-500">Order ID</p>

            <h2 className="font-bold break-all">{order.id}</h2>

            <p className="text-sm text-gray-500 mt-2">
              {order.createdAt?.toDate().toLocaleString("en-IN") || "-"}
            </p>
          </div>

          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      {/* Tracking */}
      <OrderTimeline status={order.status} />

      {/* Purchased Products */}
      <div
        className="border border-gray-200
        rounded-xl p-6 space-y-5"
      >
        <h2 className="text-xl font-bold">Purchased Products</h2>

        {order.products?.map((product) => (
          <div
            key={product.productId}
            className="flex items-center gap-4
            border-b border-gray-100 pb-4"
          >
            <img
              src={product.thumbnail}
              alt={product.title}
              className="w-20 h-20 object-contain
              bg-gray-100 rounded-lg"
            />

            <div className="flex-1">
              <h3 className="font-semibold">{product.title}</h3>

              <p className="text-sm text-gray-500">
                Quantity: {product.quantity}
              </p>

              <p className="text-sm text-gray-500 shopnest-price">
                Unit Price: {formatPrice(product.price)}
              </p>
            </div>

            <p className="font-bold">
              {formatPrice(product.price * product.quantity)}
            </p>
          </div>
        ))}

        <div className="flex justify-between">
          <span className="font-semibold">Total Amount</span>

          <span className="text-xl font-bold">{formatPrice(order.total)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Shipping Details */}
        <div
          className="border border-gray-200
          rounded-xl p-6 space-y-3"
        >
          <h2 className="text-xl font-bold">Shipping Details</h2>

          <p className="font-semibold">{customer.fullName || customer.name}</p>

          <p>{customer.address}</p>

          <p>
            {customer.city}, {customer.state}
          </p>

          <p>PIN: {customer.pincode}</p>

          <p>Phone: {customer.phone}</p>

          <p className="break-all">{customer.email}</p>
        </div>

        {/* Payment Details */}
        <div
          className="border border-gray-200
          rounded-xl p-6 space-y-4"
        >
          <h2 className="text-xl font-bold">Payment Details</h2>

          <div className="flex justify-between gap-4">
            <span className="text-gray-500">Payment Method</span>

            <span>{order.paymentMethod}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Payment Status</span>

            <span
              className={`font-semibold ${
                order.paymentStatus === "Paid"
                  ? "text-green-600"
                  : "text-yellow-600"
              }`}
            >
              {order.paymentStatus}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Total Amount</span>

            <span className="font-bold">{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      <p className="text-sm text-gray-400 text-center">
        This is a demonstration order. No real payment or delivery will occur.
      </p>
    </section>
  );
}

export default MyOrderDetails;
