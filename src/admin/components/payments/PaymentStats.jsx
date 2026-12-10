import {
  FiClock,
  FiCheckCircle,
  FiXCircle,
} from "react-icons/fi";
import { FaIndianRupeeSign } from "react-icons/fa6";
import { formatPaymentAmount } from "../../../utils/formatPaymentAmount";
import { calculatePaymentStats } from "../../../utils/calculatePaymentStats";

function PaymentStats({ payments = [] }) {
  const {
    verifiedRevenue,
    verifiedPayments,
    pendingVerification,
    notReceived,
  } = calculatePaymentStats(payments);

  const stats = [
    {
      title: "Verified UPI Revenue",
      value: formatPaymentAmount(verifiedRevenue),
      icon: FaIndianRupeeSign,
      color: "bg-green-100 text-green-700",
    },
    {
      title: "Awaiting Verification",
      value: pendingVerification,
      icon: FiClock,
      color: "bg-yellow-100 text-yellow-700",
    },
    {
      title: "Verified Payments",
      value: verifiedPayments,
      icon: FiCheckCircle,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Not Received",
      value: notReceived,
      icon: FiXCircle,
      color: "bg-red-100 text-red-700",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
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
  );
}

export default PaymentStats;
