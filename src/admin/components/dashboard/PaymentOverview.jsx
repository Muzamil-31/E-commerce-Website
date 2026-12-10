import {
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiCreditCard,
  FiArrowRight,
} from "react-icons/fi";
import { FaIndianRupeeSign } from "react-icons/fa6";
import { Link } from "react-router-dom";

import { formatPaymentAmount } from "../../../utils/formatPaymentAmount";

function PaymentOverview({ paymentStats }) {
  if (!paymentStats) return null;

  const stats = [
    {
      title: "Verified UPI Revenue",
      value: formatPaymentAmount(paymentStats.verifiedRevenue),
      icon: FaIndianRupeeSign,
      color: "bg-green-100 text-green-700",
    },
    {
      title: "Verified Payments",
      value: paymentStats.verifiedPayments,
      icon: FiCheckCircle,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Pending Verification",
      value: paymentStats.pendingVerification,
      icon: FiClock,
      color: "bg-yellow-100 text-yellow-700",
    },
    {
      title: "Not Received",
      value: paymentStats.notReceived,
      icon: FiXCircle,
      color: "bg-red-100 text-red-700",
    },
    {
      title: "Awaiting Payment",
      value: paymentStats.awaitingPayment,
      icon: FiCreditCard,
      color: "bg-gray-100 text-gray-700",
    },
  ];

  return (
    <section className="space-y-5">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Payment Overview</h2>

          <p className="text-sm text-gray-500 mt-2">
            Track verified payments and pending transactions.
          </p>
        </div>

        <Link
          to="/admin/payments"
          className="inline-flex items-center gap-2 text-sm font-medium hover:underline"
        >
          Manage Payments
          <FiArrowRight aria-hidden="true" />
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {stats.map(({ title, value, icon: Icon, color }) => (
          <div
            key={title}
            className="bg-white border border-gray-200 rounded-xl p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-gray-500">{title}</p>

              <div className={`p-3 rounded-lg ${color}`}>
                <Icon size={22} aria-hidden="true" />
              </div>
            </div>

            <h3 className="text-2xl font-bold mt-4">{value}</h3>
          </div>
        ))}
      </div>
    </section>
  );
}

export default PaymentOverview;
    