import { Link, useParams } from "react-router-dom";

import {
  FiArrowLeft,
  FiCheckCircle,
  FiRefreshCcw,
  FiAlertCircle,
} from "react-icons/fi";

import SEO from "../components/common/SEO";

import PaymentQRCode from "../components/checkout/PaymentQRCode";
import PaymentReferenceForm from "../components/checkout/PaymentReferenceForm";
import PaymentStatus from "../components/checkout/PaymentStatus";
import PaymentOrderSummary from "../components/checkout/PaymentOrderSummary";

import { usePayment, usePaymentOrder } from "../hooks/usePayment";

import { PAYMENT_STATUS } from "../utils/paymentStatus";

function Payment() {
  const { orderId } = useParams();

  const orderQuery = usePaymentOrder(orderId);
  const paymentQuery = usePayment(orderId);

  const order = orderQuery.data;
  const payment = paymentQuery.data;

  const isLoading = orderQuery.isPending || paymentQuery.isPending;

  const isError = orderQuery.isError || paymentQuery.isError;

  function refreshPayment() {
    return Promise.all([orderQuery.refetch(), paymentQuery.refetch()]);
  }

  if (isLoading) {
    return (
      <div
        role="status"
        className="min-h-[60vh] flex items-center justify-center"
      >
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-gray-200 border-t-black rounded-full animate-spin mx-auto" />

          <p className="text-gray-500 text-sm mt-4">
            Loading payment details...
          </p>
        </div>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
        <FiAlertCircle size={42} className="text-red-600" />

        <h2 className="text-xl font-semibold mt-4">Unable to load payment</h2>

        <p className="text-gray-500 text-sm mt-2">
          {orderQuery.error?.message ||
            paymentQuery.error?.message ||
            "Order details are unavailable."}
        </p>

        <button
          onClick={refreshPayment}
          className="bg-black text-white px-6 py-3 rounded-lg mt-5 cursor-pointer"
        >
          Try Again
        </button>

        <Link to="/orders" className="text-sm underline mt-4">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const paymentStatus =
    payment?.paymentStatus || order.paymentStatus || PAYMENT_STATUS.PENDING;

  const amountPaise = Math.round(order.total * 100);

  const products = order.products || [];

  const productName =
    products.length > 1
      ? `${products[0].title} + ${products.length - 1} more`
      : products[0]?.title || "ShopNest Order";

  const isCancelled = order.status === "Cancelled";

  const isUPI = order.paymentMethod === "UPI";

  const isPaid =
    paymentStatus === PAYMENT_STATUS.PAID &&
    order.paymentStatus === PAYMENT_STATUS.PAID;

  const canPay =
    isUPI &&
    !isCancelled &&
    order.paymentStatus === PAYMENT_STATUS.PENDING &&
    paymentStatus === PAYMENT_STATUS.PENDING &&
    Number.isSafeInteger(amountPaise) &&
    amountPaise > 0;

  const canSubmitReference =
    isUPI &&
    !isCancelled &&
    order.paymentStatus !== PAYMENT_STATUS.PAID &&
    [PAYMENT_STATUS.PENDING, PAYMENT_STATUS.NOT_RECEIVED].includes(
      paymentStatus,
    );

  const isAwaitingVerification =
    paymentStatus === PAYMENT_STATUS.VERIFICATION_PENDING;

  return (
    <main className="bg-gray-50 min-h-screen py-10 md:py-14">
      <SEO title="Complete Payment" noIndex />

      <div className="max-w-6xl mx-auto px-4 md:px-6">
        {/* Back Navigation */}
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-black mb-6"
        >
          <FiArrowLeft aria-hidden="true" />
          Back to My Orders
        </Link>

        {/* Page Heading */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl md:text-4xl">
            Complete Your Payment
          </h1>

          <p className="text-sm text-gray-500 mt-3 break-all">
            Order #{order.id}
          </p>
        </div>

        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-6 items-start">
          {/* Payment Section */}
          <div className="space-y-6">
            <PaymentStatus status={paymentStatus} />

            {!isUPI && (
              <div className="bg-gray-100 rounded-xl p-6 text-sm">
                This order does not use UPI payment.
              </div>
            )}

            {isCancelled && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700">
                This order has been cancelled. Do not make another payment.
              </div>
            )}

            {/* Display QR for unpaid orders */}
            {canPay && (
              <PaymentQRCode
                amountPaise={amountPaise}
                orderId={order.id}
                productName={productName}
              />
            )}
            {canPay && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <p className="text-sm font-medium text-yellow-800">
                  Your order is awaiting payment.
                </p>

                <p className="text-xs text-yellow-700 mt-2">
                  Your order will not be processed until your payment has been
                  verified. You can return to this page from My Orders.
                </p>
              </div>
            )}
            {/* Transaction Reference Form */}
            {canSubmitReference && <PaymentReferenceForm orderId={order.id} />}

            {/* Verification Pending */}
            {isAwaitingVerification && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                <h3 className="font-semibold text-yellow-800">
                  Awaiting Payment Verification
                </h3>

                <p className="text-sm text-yellow-700 mt-3">
                  Your transaction reference has been submitted. Please do not
                  make another payment while verification is pending.
                </p>

                <p className="text-sm mt-4 break-all">
                  Reference:{" "}
                  <strong>
                    {payment?.transactionReference || "Submitted"}
                  </strong>
                </p>

                <button
                  onClick={refreshPayment}
                  disabled={paymentQuery.isFetching || orderQuery.isFetching}
                  className="inline-flex items-center gap-2 border border-yellow-700 text-yellow-800 px-5 py-2 rounded-lg mt-5 text-sm cursor-pointer disabled:opacity-50"
                >
                  <FiRefreshCcw aria-hidden="true" />

                  {paymentQuery.isFetching || orderQuery.isFetching
                    ? "Checking..."
                    : "Refresh Payment Status"}
                </button>
              </div>
            )}

            {/* Verified Payment */}
            {isPaid && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center">
                <FiCheckCircle
                  size={48}
                  className="mx-auto text-green-600"
                  aria-hidden="true"
                />

                <h2 className="text-xl font-semibold text-green-800 mt-4">
                  Payment Successful
                </h2>

                <p className="text-sm text-green-700 mt-3">
                  Your payment has been verified. You can track your order from
                  My Orders.
                </p>

                <Link
                  to="/orders"
                  className="inline-block bg-black text-white px-6 py-3 rounded-lg mt-6"
                >
                  View My Orders
                </Link>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:sticky lg:top-24">
            <PaymentOrderSummary order={order} />
          </div>
        </div>
      </div>
    </main>
  );
}

export default Payment;
