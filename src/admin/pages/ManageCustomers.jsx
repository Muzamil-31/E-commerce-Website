import { useState, useMemo } from "react";

import { useCustomers, useCustomerStats } from "../hooks/useCustomers";
import { useSearchParams } from "react-router-dom";
import { formatPrice } from "../../utils/formatPrice";

import StatCard from "../components/common/StatCard";
import CustomerTable from "../components/customers/CustomerTable";

import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";

function ManageCustomers() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");

  const { data: customersData, isPending, isError, refetch } = useCustomers();
  const { data: stats = {} } = useCustomerStats();

  const customers = customersData?.customers || [];
  const total = customersData?.total || 0;
  const currentPage = customersData ? parseInt(searchParams.get("page") || "1", 10) : 1;
  const pageSize = 10;
  const totalPages = Math.ceil(total / pageSize);

  // Search customers (client-side since we don't have search index)
  const filteredCustomers = useMemo(() => {
    const text = search.trim().toLowerCase();

    return customers.filter(
      (customer) =>
        (customer.fullName || "").toLowerCase().includes(text) ||
        (customer.email || "").toLowerCase().includes(text),
    );
  }, [customers, search]);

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
            setSearchParams((prev) => {
              const params = new URLSearchParams(prev);
              params.set("page", "1");
              return params;
            });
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
        {filteredCustomers.length} customers found (of {total} total)
      </p>

      {/* Customer Table */}
      <CustomerTable customers={filteredCustomers} />

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          className="flex items-center
          justify-between gap-4 mt-6"
        >
          <button
            onClick={() => setSearchParams((prev) => {
              const params = new URLSearchParams(prev);
              params.set("page", String(currentPage - 1));
              return params;
            })}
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
            onClick={() => setSearchParams((prev) => {
              const params = new URLSearchParams(prev);
              params.set("page", String(currentPage + 1));
              return params;
            })}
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