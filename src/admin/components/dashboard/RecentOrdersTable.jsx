import { formatPrice } from "../../../utils/formatPrice";

function RecentOrdersTable({ orders }) {
  return (
    <div className="mt-8 bg-white border border-gray-200 rounded-xl p-6">
      <h2 className="text-xl font-bold mb-6">Recent Orders</h2>

      {orders.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          No orders available.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3">Order ID</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Status</th>
                <th className="p-3">Date</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-gray-100">
                  <td className="p-3">{order.id}</td>

                  <td className="p-3">{order.customer?.name || "Customer"}</td>

                  <td className="p-3">{formatPrice(order.total)}</td>

                  <td className="p-3">
                    <span className="bg-gray-100 px-3 py-1 rounded-full text-sm">
                      {order.status}
                    </span>
                  </td>

                  <td className="p-3">
                    {order.createdAt?.toDate().toLocaleDateString("en-IN") ||
                      "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default RecentOrdersTable;
