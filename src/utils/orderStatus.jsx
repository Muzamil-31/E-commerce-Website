export const ORDER_STATUSES = [
  "Placed",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export const NEXT_ORDER_STATUS = {
  Placed: "Confirmed",
  Confirmed: "Processing",
  Processing: "Shipped",
  Shipped: "Delivered",
};

const PAYMENT_GATED_STATUSES = [
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
];

export function requiresPaymentBeforeStatus(order, status) {
  return (
    order.paymentMethod !== "Cash on Delivery" &&
    order.paymentStatus !== "Paid" &&
    PAYMENT_GATED_STATUSES.includes(status)
  );
}

export const ORDER_STATUS_COLORS = {
  Placed: "bg-yellow-100 text-yellow-700",
  Confirmed: "bg-indigo-100 text-indigo-700",
  Processing: "bg-orange-100 text-orange-700",
  Shipped: "bg-blue-100 text-blue-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};
export function canCancelOrder(status, paymentStatus) {
  return (
    ["Placed", "Confirmed", "Processing"].includes(status) &&
    paymentStatus === "Pending"
  );
}