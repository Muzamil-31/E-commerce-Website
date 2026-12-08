export const PAYMENT_STATUS = Object.freeze({
  PENDING: "Pending",
  VERIFICATION_PENDING: "Verification Pending",
  PAID: "Paid",
  NOT_RECEIVED: "Not Received",
  REFUNDED: "Refunded",
});

export const PAYMENT_STATUS_STYLES = {
  [PAYMENT_STATUS.PENDING]: "bg-gray-100 text-gray-700",

  [PAYMENT_STATUS.VERIFICATION_PENDING]: "bg-yellow-100 text-yellow-700",

  [PAYMENT_STATUS.PAID]: "bg-green-100 text-green-700",

  [PAYMENT_STATUS.NOT_RECEIVED]: "bg-red-100 text-red-700",

  [PAYMENT_STATUS.REFUNDED]: "bg-blue-100 text-blue-700",
};
