const PAYMENT_STATUS_COLORS = {
  Pending: "bg-yellow-100 text-yellow-700",
  Paid: "bg-green-100 text-green-700",
};

function PaymentStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex px-3 py-1 rounded-full
        text-xs font-semibold ${
          PAYMENT_STATUS_COLORS[status] || "bg-gray-100 text-gray-700"
        }`}
    >
      {status}
    </span>
  );
}

export default PaymentStatusBadge;
