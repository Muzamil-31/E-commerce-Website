export function formatPaymentAmount(amountPaise) {
  if (!Number.isSafeInteger(amountPaise) || amountPaise < 0) {
    return "—";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amountPaise / 100);
}
