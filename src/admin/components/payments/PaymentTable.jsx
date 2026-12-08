import { FiCopy, FiExternalLink } from "react-icons/fi";

import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import {
  PAYMENT_STATUS,
  PAYMENT_STATUS_STYLES,
} from "../../../utils/paymentStatus";

import { formatPaymentAmount } from "../../../utils/formatPaymentAmount";

function PaymentTable({ payments = [], onVerify }) {
  async function copyReference(reference) {
    try {
      await navigator.clipboard.writeText(reference);

      toast.success("Transaction reference copied!");
    } catch {
      toast.error("Unable to copy reference.");
    }
  }

  if (!payments.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
        <h3 className="font-semibold">No payments found</h3>

        <p className="text-sm text-gray-500 mt-2">
          Customer payment submissions will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left whitespace-nowrap">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="px-5 py-4">Order ID</th>
              <th className="px-5 py-4">Method</th>
              <th className="px-5 py-4">Transaction Reference</th>
              <th className="px-5 py-4">Expected Amount</th>
              <th className="px-5 py-4">Received Amount</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Date</th>
              <th className="px-5 py-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {payments.map((payment) => {
              const status = payment.paymentStatus;

              const createdAt = payment.createdAt?.toDate?.();

              const isPending = status === PAYMENT_STATUS.VERIFICATION_PENDING;

              return (
                <tr key={payment.id} className="hover:bg-gray-50">
                  {/* Order ID */}
                  <td className="px-5 py-5 font-medium">
                    <span title={payment.orderId}>
                      #{payment.orderId?.slice(0, 8)}
                    </span>
                  </td>

                  {/* Payment Method */}
                  <td className="px-5 py-5">{payment.paymentMethod}</td>

                  {/* Transaction Reference */}
                  <td className="px-5 py-5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono">
                        {payment.transactionReference || "—"}
                      </span>

                      {payment.transactionReference && (
                        <button
                          onClick={() =>
                            copyReference(payment.transactionReference)
                          }
                          aria-label="Copy transaction reference"
                          className="text-gray-500 hover:text-black cursor-pointer"
                        >
                          <FiCopy size={16} />
                        </button>
                      )}
                    </div>
                  </td>

                  {/* Expected Amount */}
                  <td className="px-5 py-5 font-semibold">
                    {formatPaymentAmount(payment.expectedAmount)}
                  </td>

                  {/* Received Amount */}
                  <td className="px-5 py-5">
                    {status === PAYMENT_STATUS.PAID &&
                    Number.isSafeInteger(payment.receivedAmount) &&
                    payment.receivedAmount > 0 &&
                    payment.receivedAmount === payment.expectedAmount &&
                    payment.verifiedBy &&
                    payment.verifiedAt ? (
                      <span className="text-green-700 font-semibold">
                        {formatPaymentAmount(payment.receivedAmount)}
                      </span>
                    ) : (
                      <span className="text-gray-400">Not verified</span>
                    )}
                  </td>

                  {/* Payment Status */}
                  <td className="px-5 py-5">
                    <span
                      className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                        PAYMENT_STATUS_STYLES[status] ||
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {status}
                    </span>
                  </td>

                  {/* Date */}
                  <td className="px-5 py-5 text-gray-500">
                    {createdAt ? createdAt.toLocaleString("en-IN") : "—"}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-5">
                    <div className="flex items-center gap-3">
                      <Link
                        to={`/admin/orders/${payment.orderId}`}
                        className="inline-flex items-center gap-2 text-blue-600"
                      >
                        View Order
                        <FiExternalLink size={14} aria-hidden="true" />
                      </Link>

                      {isPending && (
                        <button
                          type="button"
                          onClick={() => onVerify(payment)}
                          className="bg-black text-white px-4 py-2 rounded-lg text-sm hover:bg-gray-800 cursor-pointer"
                        >
                          Verify
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PaymentTable;
