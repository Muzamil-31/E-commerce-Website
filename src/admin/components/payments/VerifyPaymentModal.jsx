import { useState } from "react";

import { FiX, FiCheckCircle, FiXCircle, FiShield } from "react-icons/fi";

import { useVerifyPayment } from "../../../hooks/useAdminPayments";

import { formatPaymentAmount } from "../../../utils/formatPaymentAmount";

function VerifyPaymentModal({ payment, onClose }) {
  const [receivedAmount, setReceivedAmount] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const { mutateAsync, isPending } = useVerifyPayment();

  const amountPaise = Math.round(Number(receivedAmount) * 100);

  const validAmount =
    /^\d+(\.\d{1,2})?$/.test(receivedAmount) &&
    Number.isSafeInteger(amountPaise) &&
    amountPaise === payment.expectedAmount;

  const validNote =
    adminNote.trim().length > 0 && adminNote.trim().length <= 500;

  async function handleVerification(action) {
    if (isPending || !validNote) return;

    if (action === "received" && (!validAmount || !confirmed)) {
      return;
    }

    try {
      await mutateAsync({
        orderId: payment.orderId,
        action,

        receivedAmount: action === "received" ? amountPaise : null,

        adminNote,
        confirmed,
      });

      onClose();
    } catch {
      // Error toast handled by mutation hook
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="verify-payment-title"
        className="bg-white shopnest-popup rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 id="verify-payment-title" className="text-xl font-bold">
            Verify Payment
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close verification"
            className="text-gray-500 hover:text-black cursor-pointer"
          >
            <FiX size={24} />
          </button>
        </div>

        {/* Payment Details */}
        <div className="bg-gray-50 rounded-lg p-4 mt-5 space-y-4">
          <div className="text-sm">
            <p className="text-gray-500">Order ID</p>

            <p className="font-medium break-all mt-1">{payment.orderId}</p>
          </div>

          <div className="text-sm">
            <p className="text-gray-500">Transaction Reference</p>

            <p className="font-mono font-semibold mt-1">
              {payment.transactionReference}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Expected Amount</p>

            <p className="text-2xl font-bold mt-1">
              {formatPaymentAmount(payment.expectedAmount)}
            </p>
          </div>
        </div>

        {/* Received Amount */}
        <div className="mt-6">
          <label
            htmlFor="receivedAmount"
            className="block text-sm font-medium mb-2"
          >
            Actual Received Amount (₹)
          </label>

          <input
            id="receivedAmount"
            type="text"
            inputMode="decimal"
            value={receivedAmount}
            onChange={(e) => setReceivedAmount(e.target.value)}
            placeholder="Enter amount from bank statement"
            className="w-full border border-gray-300 rounded-lg px-4 py-3"
          />

          {receivedAmount && !validAmount && (
            <p className="text-xs text-red-600 mt-2">
              Received amount must match the expected amount.
            </p>
          )}
        </div>

        {/* Verification Notes */}
        <div className="mt-5">
          <label htmlFor="adminNote" className="block text-sm font-medium mb-2">
            Admin Verification Notes
          </label>

          <textarea
            id="adminNote"
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Enter verification details..."
            className="w-full border border-gray-300 rounded-lg px-4 py-3 resize-none"
          />
        </div>

        {/* Confirmation */}
        <label className="flex items-start gap-3 mt-5 cursor-pointer">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="w-4 h-4 mt-1 accent-green-700"
          />

          <span className="text-sm text-gray-600">
            I have checked the actual bank credit, receiver account, transaction
            reference and received amount.
          </span>
        </label>

        {/* Security Reminder */}
        <div className="flex items-start gap-3 bg-yellow-50 rounded-lg p-4 mt-5">
          <FiShield
            size={20}
            className="text-yellow-700 shrink-0"
            aria-hidden="true"
          />

          <p className="text-xs text-yellow-800">
            A customer-submitted reference is not proof of payment. Verify your
            bank transaction before confirming receipt.
          </p>
        </div>

        {/* Actions */}
        <div className="grid sm:grid-cols-2 gap-3 mt-6">
          <button
            type="button"
            onClick={() => handleVerification("received")}
            disabled={isPending || !validAmount || !confirmed || !validNote}
            className="flex items-center justify-center gap-2 bg-green-700 text-white rounded-lg px-4 py-3 text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiCheckCircle aria-hidden="true" />

            {isPending ? "Processing..." : "Confirm Received"}
          </button>

          <button
            type="button"
            onClick={() => handleVerification("not-received")}
            disabled={isPending || !validNote}
            className="flex items-center justify-center gap-2 border border-red-600 text-red-600 rounded-lg px-4 py-3 text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiXCircle aria-hidden="true" />
            Not Received
          </button>
        </div>
      </div>
    </div>
  );
}

export default VerifyPaymentModal;
