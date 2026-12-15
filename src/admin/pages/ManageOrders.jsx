import { useState, useMemo } from "react";

import { useAdminOrders, useUpdateOrderStatus } from "../hooks/useAdminOrders";

import { usePagination } from "../../hooks/usePagination";
import { useDebounce } from "../../hooks/useDebounce";
import {
  ORDER_STATUSES,
  requiresPaymentBeforeStatus,
} from "../../utils/orderStatus";
import StatCard from "../components/common/StatCard";
import OrderTable from "../components/orders/OrderTable";

import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";

function ManageOrders() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const debouncedSearch = useDebounce(search, 300);
  const { data: orders = [], isPending, isError, refetch } = useAdminOrders();

  const updateMutation = useUpdateOrderStatus();

  // Order statistics
  const stats = useMemo(() => {
    return {
      total: orders.length,

      pending: orders.filter((order) => order.status === "Placed").length,

      shipped: orders.filter((order) => order.status === "Shipped").length,

      delivered: orders.filter((order) => order.status === "Delivered").length,
    };
  }, [orders]);

  // Search and filter
  const filteredOrders = useMemo(() => {
    const text = debouncedSearch.trim().toLowerCase();

    return orders.filter((order) => {
      const customerName =
        order.customer?.fullName || order.customer?.name || "";

      const matchesSearch =
        order.id.toLowerCase().includes(text) ||
        customerName.toLowerCase().includes(text) ||
        (order.customer?.email || "").toLowerCase().includes(text);

      const matchesStatus = !status || order.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [orders, debouncedSearch, status]);

  const { currentPage, setCurrentPage, totalPages, paginatedItems } =
    usePagination(filteredOrders, 10);

  // Open confirmation modal
  const handleStatusChange = (order, nextStatus) => {
    setSelectedOrder({
      order,
      nextStatus,
    });
  };

  // Confirm status update
  const confirmStatusChange = async () => {
    if (!selectedOrder) return;

    try {
      await updateMutation.mutateAsync({
        id: selectedOrder.order.id,
        status: selectedOrder.nextStatus,
      });

      setSelectedOrder(null);
    } catch {
      // Error handled by mutation hook
    }
  };

  if (isPending) {
    return <Loader />;
  }

  if (isError) {
    return (
      <ErrorMessage
        message="Failed to load customer orders."
        onRetry={refetch}
      />
    );
  }

  return (
    <section>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Manage Orders</h1>

        <p className="text-gray-500 mt-2">
          Monitor and manage customer orders.
        </p>
      </div>

      {/* Statistics */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2
        xl:grid-cols-4 gap-6 mb-8"
      >
        <StatCard
          title="Total Orders"
          value={stats.total}
          description="All customer orders"
        />

        <StatCard
          title="Pending Orders"
          value={stats.pending}
          description="Awaiting confirmation"
        />

        <StatCard
          title="Shipped Orders"
          value={stats.shipped}
          description="Orders in transit"
        />

        <StatCard
          title="Delivered Orders"
          value={stats.delivered}
          description="Completed orders"
        />
      </div>

      {/* Search and Filter */}
      <div
        className="bg-white border border-gray-200
        rounded-xl p-4 mb-6 flex flex-col md:flex-row gap-4"
      >
        <input
          type="search"
          placeholder="Search orders or customers..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="flex-1 border border-gray-300
          rounded-lg px-4 py-3 outline-none"
        />

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setCurrentPage(1);
          }}
          className="border border-gray-300
          rounded-lg px-4 py-3"
        >
          <option value="">All Status</option>

          {ORDER_STATUSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <button
          onClick={() => refetch()}
          className="border border-gray-300
          rounded-lg px-4 py-3 cursor-pointer"
        >
          Refresh
        </button>
      </div>

      <p className="text-sm text-gray-500 mb-4">
        {filteredOrders.length} orders found
      </p>

      {/* Order Table */}
      <OrderTable
        orders={paginatedItems}
        onStatusChange={handleStatusChange}
        isUpdating={updateMutation.isPending}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          className="flex items-center
          justify-between gap-4 mt-6"
        >
          <button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="border border-gray-300 bg-white
            px-4 py-2 rounded-lg disabled:opacity-50"
          >
            Previous
          </button>

          <p className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </p>

          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="border border-gray-300 bg-white
            px-4 py-2 rounded-lg disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Confirmation Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 bg-black/50
          z-[100] flex items-center justify-center p-4"
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="order-status-title"
            className="bg-white shopnest-popup rounded-xl
            p-6 w-full max-w-md"
          >
            <h2 id="order-status-title" className="text-xl font-bold">
              Update Order Status
            </h2>

            <p className="text-gray-600 mt-4">
              Change order status from{" "}
              <strong>{selectedOrder.order.status}</strong> to{" "}
              <strong>{selectedOrder.nextStatus}</strong>?
            </p>

            {selectedOrder.nextStatus === "Delivered" && (
              <p
                className={`text-sm mt-3 ${
                  selectedOrder.order.paymentMethod === "Cash on Delivery"
                    ? "text-orange-600"
                    : "text-green-600"
                }`}
              >
                {selectedOrder.order.paymentMethod === "Cash on Delivery"
                  ? "Confirm that delivery was successful and the COD cash was collected. This will mark the order as Delivered and payment as Paid."
                  : "The online payment is verified. Confirm successful delivery."}
              </p>
            )}

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setSelectedOrder(null)}
                disabled={updateMutation.isPending}
                className="border border-gray-300
                px-5 py-2 rounded-lg cursor-pointer"
              >
                Cancel
              </button>

              <button
                onClick={confirmStatusChange}
                disabled={
                  updateMutation.isPending ||
                  requiresPaymentBeforeStatus(
                    selectedOrder.order,
                    selectedOrder.nextStatus,
                  )
                }
                className="bg-black text-white
                px-5 py-2 rounded-lg cursor-pointer
                disabled:opacity-50"
              >
                {updateMutation.isPending ? "Updating..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ManageOrders;
