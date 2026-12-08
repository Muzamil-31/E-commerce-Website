import { PAYMENT_STATUS } from "./paymentStatus";

export function calculatePaymentStats(payments = [], orders = []) {
  const verifiedPayments = payments.filter(
    (payment) =>
      payment.paymentMethod === "UPI" &&
      payment.currency === "INR" &&
      payment.paymentStatus === PAYMENT_STATUS.PAID &&
      Number.isSafeInteger(payment.receivedAmount) &&
      payment.receivedAmount > 0 &&
      payment.receivedAmount === payment.expectedAmount &&
      !!payment.verifiedBy &&
      !!payment.verifiedAt,
  );

  const verifiedRevenue = verifiedPayments.reduce(
    (sum, payment) => sum + payment.receivedAmount,
    0,
  );

  const pendingVerification = payments.filter(
    (payment) => payment.paymentStatus === PAYMENT_STATUS.VERIFICATION_PENDING,
  ).length;

  const notReceived = payments.filter(
    (payment) => payment.paymentStatus === PAYMENT_STATUS.NOT_RECEIVED,
  ).length;

  const paymentOrderIds = new Set(payments.map((payment) => payment.orderId));

  const awaitingPayment = orders.filter(
    (order) =>
      order.paymentMethod === "UPI" &&
      order.paymentStatus === PAYMENT_STATUS.PENDING &&
      order.status !== "Cancelled" &&
      !paymentOrderIds.has(order.id),
  ).length;

  return {
    verifiedRevenue,
    verifiedPayments: verifiedPayments.length,
    pendingVerification,
    notReceived,
    awaitingPayment,
  };
}
