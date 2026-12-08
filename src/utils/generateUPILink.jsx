import { PAYMENT_CONFIG } from "../config/paymentConfig";

export function generateUPILink({ amountPaise, orderId, productName }) {
  const { upiId, upiName, currency } = PAYMENT_CONFIG;

  if (!upiId || !upiName) {
    throw new Error("UPI configuration is missing.");
  }
  if (!/^[^\s@]+@[^\s@]+$/.test(upiId)) {
    throw new Error("Invalid UPI ID.");
  }

  if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
    throw new Error("Invalid payment amount.");
  }

  if (!orderId) {
    throw new Error("Order ID is required.");
  }

  const amount = (amountPaise / 100).toFixed(2);

  const note = `${orderId} - ${productName || "ShopNest Order"}`.slice(0, 80);

  const params = {
    pa: upiId,
    pn: upiName,
    am: amount,
    cu: currency,
    tr: orderId,
    tn: note,
  };

  const query = Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  return `upi://pay?${query}`;
}
