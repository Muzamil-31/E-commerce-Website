import { useState, useMemo } from "react";

import { useCustomers } from "../hooks/useCustomers";
import { usePagination } from "../../hooks/usePagination";
import { formatPrice } from "../../utils/formatPrice";

import StatCard from "../components/common/StatCard";
import CustomerTable from "../components/customers/CustomerTable";

import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";

function ManageCustomers() {
  const [search, setSearch] = useState("");

  const { data: customers = [], isPending, isError, refetch } = useCustomers();

  // Customer statistics
  const stats = useMemo(() => {
    return {
      totalCustomers: customers.length,

      purchasingCustomers: customers.filter(
        (customer) => customer.totalOrders > 0,
      ).length,

      totalRevenue: customers.reduce(
        (total, customer) => total + customer.totalSpent,
        0,
      ),
    };
  }, [customers]);

  // Search customers
  const filteredCustomers = useMemo(() => {
    const text = search.trim().toLowerCase();

    return customers.filter(
      (customer) =>
        (customer.fullName || "").toLowerCase().includes(text) ||
        (customer.email || "").toLowerCase().includes(text),
    );
  }, [customers, search]);

  const { currentPage, setCurrentPage, totalPages, paginatedItems } =
    usePagination(filteredCustomers, 10);

  if (isPending) {
    return <Loader />;
  }

  if (isError) {
    return (
      <ErrorMessage message="Failed to load customers." onRetry={refetch} />
    );
  }

  return (
    <section>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Manage Customers</h1>

        <p className="text-gray-500 mt-2">
          View your registered customers and purchase activity.
        </p>
      </div>

      {/* Statistics */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2
        xl:grid-cols-3 gap-6 mb-8"
      >
        <StatCard
          title="Total Customers"
          value={stats.totalCustomers}
          description="Registered customer profiles"
        />

        <StatCard
          title="Purchasing Customers"
          value={stats.purchasingCustomers}
          description="Customers who placed orders"
        />

        <StatCard
          title="Customer Revenue"
          value={formatPrice(stats.totalRevenue)}
          description="Total paid customer orders"
        />
      </div>

      {/* Search */}
      <div
        className="bg-white border border-gray-200
        rounded-xl p-4 mb-6 flex flex-col sm:flex-row gap-4"
      >
        <input
          type="search"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="flex-1 border border-gray-300
          rounded-lg px-4 py-3 outline-none"
        />

        <button
          onClick={() => refetch()}
          className="border border-gray-300 px-4 py-3
          rounded-lg cursor-pointer"
        >
          Refresh
        </button>
      </div>

      <p className="text-sm text-gray-500 mb-4">
        {filteredCustomers.length} customers found
      </p>

      {/* Customer Table */}
      <CustomerTable customers={paginatedItems} />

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
    </section>
  );
}

export default ManageCustomers;
