import { useAuth } from "../../hooks/useAuth";
import { useDashboard } from "../hooks/useDashboard";
import { formatPrice } from "../../utils/formatPrice";

import StatCard from "../components/StatCard";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";

function Dashboard() {
  const { user } = useAuth();

  const { data, isPending, isError, refetch } = useDashboard();

  if (isPending) {
    return <Loader />;
  }

  if (isError) {
    return (
      <ErrorMessage
        message="Failed to load dashboard statistics."
        onRetry={refetch}
      />
    );
  }

  const stats = [
    {
      title: "Total Products",
      value: data.totalProducts,
      description: "Products in your store",
    },
    {
      title: "Total Orders",
      value: data.totalOrders,
      description: "All customer orders",
    },
    {
      title: "Total Customers",
      value: data.totalCustomers,
      description: "Registered customers",
    },
    {
      title: "Total Revenue",
      value: formatPrice(data.totalRevenue),
      description: "Paid order revenue",
    },
    {
      title: "Low Stock Products",
      value: data.lowStockProducts,
      description: "10 or fewer items remaining",
    },
    {
      title: "Pending Orders",
      value: data.pendingOrders,
      description: "Orders awaiting confirmation",
    },
  ];

  return (
    <section>
      {/* Header */}
      <div
        className="flex flex-wrap items-center
        justify-between gap-4 mb-8"
      >
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>

          <p className="text-gray-500 mt-2">
            Welcome back, {user?.displayName || "Admin"}
          </p>
        </div>

        <button
          onClick={() => refetch()}
          className="border border-gray-300 bg-white
          px-4 py-2 rounded-lg cursor-pointer"
        >
          Refresh
        </button>
      </div>

      {/* Statistics Cards */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2
        xl:grid-cols-3 gap-6"
      >
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            description={stat.description}
          />
        ))}
      </div>

      {/* Recent Orders */}
      <div
        className="mt-8 bg-white border
        border-gray-200 rounded-xl p-6"
      >
        <h2 className="text-xl font-bold mb-6">Recent Orders</h2>

        {data.recentOrders.length === 0 ? (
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
                {data.recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-100">
                    <td className="p-3">{order.id}</td>

                    <td className="p-3">
                      {order.customer?.name || "Customer"}
                    </td>

                    <td className="p-3">{formatPrice(order.total)}</td>

                    <td className="p-3">
                      <span
                        className="bg-gray-100
                        px-3 py-1 rounded-full text-sm"
                      >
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
    </section>
  );
}

export default Dashboard;
