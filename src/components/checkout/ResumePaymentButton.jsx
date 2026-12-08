import { Link } from "react-router-dom";
import { FiCreditCard } from "react-icons/fi";

import { usePayment } from "../../hooks/usePayment";
import { PAYMENT_STATUS } from "../../utils/paymentStatus";

function ResumePaymentButton({ order }) {
  const isUPI = order.paymentMethod === "UPI";

  const isCancelled = order.status === "Cancelled";

  const {
    data: payment,
    isPending,
    isError,
  } = usePayment(isUPI && !isCancelled ? order.id : undefined);

  if (!isUPI || isCancelled) {
    return null;
  }

  if (isPending || isError) {
    return (
      <Link to={`/payment/${order.id}`} className="text-sm underline">
        View Payment Details
      </Link>
    );
  }

  const status = payment?.paymentStatus || order.paymentStatus;

  if (
    order.paymentStatus === PAYMENT_STATUS.PAID ||
    status === PAYMENT_STATUS.PAID ||
    status === PAYMENT_STATUS.REFUNDED
  ) {
    return null;
  }

  const buttonText =
    status === PAYMENT_STATUS.VERIFICATION_PENDING
      ? "View Payment Status"
      : status === PAYMENT_STATUS.NOT_RECEIVED
        ? "Resolve Payment"
        : "Complete Payment";

  return (
    <Link
      to={`/payment/${order.id}`}
      className="inline-flex items-center justify-center gap-2 bg-black text-white px-5 py-3 rounded-lg text-sm hover:bg-gray-800 transition-colors"
    >
      <FiCreditCard size={18} aria-hidden="true" />

      {buttonText}
    </Link>
  );
}

export default ResumePaymentButton;
