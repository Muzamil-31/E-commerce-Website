import { useState } from "react";
import { Link } from "react-router-dom";
import SEO from "../components/common/SEO";
import { useMyOrders } from "../hooks/useOrders";
import { ORDER_STATUSES } from "../utils/orderStatus";

import OrderCard from "../components/orders/OrderCard";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";

function MyOrders() {
  const [status, setStatus] = useState("");

  const { data: orders = [], isPending, isError, refetch } = useMyOrders();

  const filteredOrders = orders.filter(
    (order) => !status || order.status === status,
  );

  if (isPending) {
    return <Loader />;
  }

  if (isError) {
    return (
      <ErrorMessage message="Failed to load your orders." onRetry={refetch} />
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-4 py-10">
      <SEO title="Admin Dashboard" noIndex />
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">My Orders</h1>

        <p className="text-gray-500 mt-2">
          View and track your recent purchases.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <h2 className="text-2xl font-semibold">No orders yet</h2>

          <p className="text-gray-500 mt-3">
            Your placed orders will appear here.
          </p>

          <Link
            to="/products"
            className="inline-block bg-black text-white
            px-6 py-3 rounded-lg mt-6"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <>
          {/* Filter */}
          <div
            className="flex flex-wrap items-center
            justify-between gap-4 mb-6"
          >
            <p className="text-sm text-gray-500">
              {filteredOrders.length} orders found
            </p>

            <div className="flex gap-3">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="border border-gray-300
                px-4 py-2 rounded-lg"
              >
                <option value="">All Orders</option>

                {ORDER_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <button
                onClick={() => refetch()}
                className="border border-gray-300
                px-4 py-2 rounded-lg cursor-pointer"
              >
                Refresh
              </button>
            </div>
          </div>

          {/* Order List */}
          <div className="space-y-6">
            {filteredOrders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}

            {filteredOrders.length === 0 && (
              <p className="text-center text-gray-500 py-10">
                No orders found for this status.
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default MyOrders;
