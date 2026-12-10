import { useParams, Link, useSearchParams } from "react-router-dom";

import { useCustomerById } from "../hooks/useCustomers";
import { formatPrice } from "../../utils/formatPrice";
import OrderStatusBadge from "../../components/orders/OrderStatusBadge";
import StatCard from "../components/common/StatCard";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";

function CustomerDetails() {
  const { id } = useParams();
  const [, setSearchParams] = useSearchParams();

  const { data: customer, isPending, isError, refetch } = useCustomerById(id);

  const handlePageChange = (page) => {
    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);

      params.set("page", String(page));

      return params;
    });
  };

  if (isPending) {
    return <Loader />;
  }

  if (isError) {
    return (
      <ErrorMessage
        message="Failed to load customer details."
        onRetry={refetch}
      />
    );
  }

  return (
    <section className="space-y-6">
      {/* Header */}
      <div
        className="flex flex-wrap items-center
        justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold">Customer Details</h1>

          <p className="text-gray-500 mt-2">
            View customer profile and purchase history.
          </p>
        </div>

        <Link to="/admin/customers" className="text-gray-600 hover:text-black">
          ← Back to Customers
        </Link>
      </div>

      {/* Customer Profile */}
      <div
        className="bg-white border border-gray-200
        rounded-xl p-6"
      >
        <div className="flex flex-wrap items-center gap-5">
          <div
            className="w-20 h-20 bg-black text-white
            rounded-full flex items-center justify-center
            text-3xl font-bold"
          >
            {(customer.fullName || customer.email || "C")[0].toUpperCase()}
          </div>

          <div>
            <h2 className="text-2xl font-bold">
              {customer.fullName || "Customer"}
            </h2>

            <p className="text-gray-500 break-all">{customer.email}</p>

            <span
              className="inline-block bg-gray-100
              px-3 py-1 rounded-full text-xs capitalize mt-2"
            >
              {customer.role}
            </span>
          </div>
        </div>

        <div
          className="grid grid-cols-1 md:grid-cols-2
          gap-4 mt-6 border-t border-gray-200 pt-6"
        >
          <div>
            <p className="text-sm text-gray-500">Customer UID</p>

            <p className="font-medium break-all">
              {customer.uid || customer.id}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Joined Date</p>

            <p className="font-medium">
              {customer.createdAt?.toDate().toLocaleDateString("en-IN") || "-"}
            </p>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard
          title="Total Orders"
          value={customer.totalOrders}
          description="All placed orders"
        />

        <StatCard
          title="Delivered Orders"
          value={customer.deliveredOrders}
          description="Completed orders"
        />

        <StatCard
          title="Total Spent"
          value={formatPrice(customer.totalSpent)}
          description="Paid order amount"
        />
      </div>

      {/* Customer Order History */}
      <div
        className="bg-white border border-gray-200
        rounded-xl p-6"
      >
        <h2 className="text-xl font-bold mb-6">Order History</h2>

        {customer.orders.length === 0 ? (
          <p className="text-center text-gray-500 py-10">
            {customer.totalOrders === 0
              ? "This customer has not placed any orders."
              : "No orders found on this page."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {customer.orders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-100">
                    <td className="p-4 font-medium">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </td>

                    <td className="p-4">{formatPrice(order.total)}</td>

                    <td className="p-4">{order.paymentStatus}</td>

                    <td className="p-4">
                      <OrderStatusBadge status={order.status} />
                    </td>

                    <td className="p-4 text-sm text-gray-500">
                      {order.createdAt?.toDate().toLocaleDateString("en-IN") ||
                        "-"}
                    </td>

                    <td className="p-4">
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="border border-gray-300
                        px-3 py-2 rounded-lg text-sm"
                      >
                        View Order
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {customer.totalPages > 1 && (
          <div className="flex items-center justify-between mt-6">
            <button
              disabled={customer.currentPage <= 1}
              onClick={() => handlePageChange(customer.currentPage - 1)}
              className="border border-gray-300 bg-white
              px-4 py-2 rounded-lg disabled:opacity-50"
            >
              Previous
            </button>

            <span className="text-sm text-gray-600">
              Page {customer.currentPage} of {customer.totalPages}
            </span>

            <button
              disabled={customer.currentPage >= customer.totalPages}
              onClick={() => handlePageChange(customer.currentPage + 1)}
              className="border border-gray-300 bg-white
              px-4 py-2 rounded-lg disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default CustomerDetails;
