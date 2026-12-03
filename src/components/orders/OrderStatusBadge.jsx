import { ORDER_STATUS_COLORS } from "../../utils/orderStatus";
function OrderStatusBadge({ status }) {
  const color = ORDER_STATUS_COLORS[status] || "bg-gray-100 text-gray-700";

  return (
    <span
      className={`inline-block px-3 py-1
      rounded-full text-xs font-medium ${color}`}
    >
      {status}
    </span>
  );
}

export default OrderStatusBadge;
