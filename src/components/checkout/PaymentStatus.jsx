import {
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiRefreshCcw,
} from "react-icons/fi";

import {
  PAYMENT_STATUS,
  PAYMENT_STATUS_STYLES,
} from "../../utils/paymentStatus";

const STATUS_DETAILS = {
  [PAYMENT_STATUS.PENDING]: {
    icon: FiClock,
    message: "Complete your payment using the UPI QR code.",
  },

  [PAYMENT_STATUS.VERIFICATION_PENDING]: {
    icon: FiClock,
    message:
      "Your payment reference has been submitted. We are awaiting verification.",
  },

  [PAYMENT_STATUS.PAID]: {
    icon: FiCheckCircle,
    message: "Your payment has been verified successfully.",
  },

  [PAYMENT_STATUS.NOT_RECEIVED]: {
    icon: FiXCircle,
    message:
      "Your payment could not be verified. Check your transaction before submitting another reference.",
  },

  [PAYMENT_STATUS.REFUNDED]: {
    icon: FiRefreshCcw,
    message: "Your payment has been refunded.",
  },
};

function PaymentStatus({ status }) {
  const details = STATUS_DETAILS[status];

  const Icon = details?.icon || FiClock;

  return (
    <div
      role="status"
      className="border border-gray-200 rounded-xl bg-white p-5"
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h3 className="font-semibold">Payment Status</h3>

        <span
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
            PAYMENT_STATUS_STYLES[status] || "bg-gray-100 text-gray-700"
          }`}
        >
          <Icon size={15} aria-hidden="true" />

          {status}
        </span>
      </div>

      <p className="text-sm text-gray-600 mt-3">
        {details?.message || "Payment status is unavailable."}
      </p>
    </div>
  );
}

export default PaymentStatus;
