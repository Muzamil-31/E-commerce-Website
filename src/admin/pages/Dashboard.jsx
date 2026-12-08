import { useAuth } from "../../hooks/useAuth";
import { useDashboard } from "../hooks/useDashboard";
import { formatPrice } from "../../utils/formatPrice";

import StatCard from "../components/common/StatCard";
import RecentOrdersTable from "../components/dashboard/RecentOrdersTable";
import PaymentOverview from "../components/dashboard/PaymentOverview";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";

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
      title: "Paid Order Value",
      value: formatPrice(data.totalRevenue),
      description: "Paid order value across payment methods",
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

      <div className="my-8">
        <PaymentOverview paymentStats={data.paymentStats} />
      </div>

      <RecentOrdersTable orders={data.recentOrders} />
    </section>
  );
}

export default Dashboard;
