import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

import {
  useCustomers,
  useAllCustomers,
  useCustomerStats,
} from "../hooks/useCustomers";
import { useDebounce } from "../../hooks/useDebounce";
import { formatPrice } from "../../utils/formatPrice";

import StatCard from "../components/common/StatCard";
import CustomerTable from "../components/customers/CustomerTable";

import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";

function ManageCustomers() {
  const [search, setSearch] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();

  const debouncedSearch = useDebounce(search, 300);

  const hasSearch = Boolean(debouncedSearch.trim());

  // Paginated customers
  const {
    data: customersData,
    isLoading,
    isError,
    isFetching,
    currentPage: customerPage,
    hasCount,
    refetch,
  } = useCustomers(!hasSearch);

  // Full customer list for searching
  const {
    data: allCustomersData,
    isLoading: allCustomersLoading,
    isError: allCustomersError,
    isFetching: allCustomersFetching,
    refetch: refetchAllCustomers,
  } = useAllCustomers(hasSearch);

  // Customer statistics
  const {
    data: stats = {},
    refetch: refetchStats,
    isFetching: isStatsFetching,
  } = useCustomerStats();

  // Active query states
  const isResultsLoading = hasSearch ? allCustomersLoading : isLoading;

  const isResultsError = hasSearch ? allCustomersError : isError;

  const isResultsFetching = hasSearch ? allCustomersFetching : isFetching;

  const isRefreshing = isResultsFetching || isStatsFetching;

  // Customer data
  const customers = useMemo(
    () =>
      (hasSearch ? allCustomersData?.customers : customersData?.customers) ||
      [],
    [allCustomersData?.customers, customersData?.customers, hasSearch],
  );

  const total = hasSearch
    ? allCustomersData?.total || 0
    : customersData?.total || 0;

  // Validate page number
  const requestedPage = Number(searchParams.get("page") || 1);

  const requestedPageNumber =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const pageSize = 10;

  // Search across the full customer list
  const filteredCustomers = useMemo(() => {
    const text = debouncedSearch.trim().toLowerCase();

    return customers.filter(
      (customer) =>
        (customer.fullName || "").toLowerCase().includes(text) ||
        (customer.email || "").toLowerCase().includes(text),
    );
  }, [customers, debouncedSearch]);

  // Pagination
  const resultCount = hasSearch ? filteredCustomers.length : total;

  const totalPages = Math.ceil(resultCount / pageSize);

  const currentPage = hasSearch
    ? Math.min(requestedPageNumber, Math.max(1, totalPages))
    : customerPage;

  useEffect(() => {
    const pageCountResolved = hasSearch ? !!allCustomersData : hasCount;

    if (!pageCountResolved || requestedPage === currentPage) return;

    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);

        params.set("page", String(currentPage));

        return params;
      },
      { replace: true },
    );
  }, [
    allCustomersData,
    currentPage,
    hasCount,
    hasSearch,
    requestedPage,
    setSearchParams,
  ]);

  const displayedCustomers = hasSearch
    ? filteredCustomers.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize,
      )
    : filteredCustomers;

  // Refresh active customer list and statistics
  const handleRefresh = async () => {
    await Promise.all([
      hasSearch ? refetchAllCustomers() : refetch(),
      refetchStats(),
    ]);
  };

  // Search handler
  const handleSearch = (e) => {
    setSearch(e.target.value);

    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);

        params.set("page", "1");

        return params;
      },
      { replace: true },
    );
  };

  // Pagination handler
  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) {
      return;
    }

    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);

      params.set("page", String(newPage));

      return params;
    });
  };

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
          value={stats.totalCustomers ?? "—"}
          description="Registered customer profiles"
        />

        <StatCard
          title="Purchasing Customers"
          value={stats.purchasingCustomers ?? "—"}
          description="Customers with paid orders"
        />

        <StatCard
          title="Customer Revenue"
          value={
            stats.totalRevenue === undefined
              ? "—"
              : formatPrice(stats.totalRevenue)
          }
          description="Total paid customer orders"
        />
      </div>

      {/* Search - Always mounted */}
      <div
        className="bg-white border border-gray-200
        rounded-xl p-4 mb-6 flex flex-col sm:flex-row gap-4"
      >
        <input
          type="search"
          placeholder="Search by name or email..."
          value={search}
          onChange={handleSearch}
          className="flex-1 border border-gray-300
          rounded-lg px-4 py-3 outline-none"
        />

        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="border border-gray-300 px-4 py-3
          rounded-lg cursor-pointer disabled:opacity-50
          disabled:cursor-not-allowed"
        >
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Customer results */}
      <div aria-busy={isResultsFetching}>
        {isResultsError ? (
          <ErrorMessage
            message="Failed to load customers."
            onRetry={handleRefresh}
          />
        ) : isResultsLoading ? (
          <div className="py-10">
            <Loader />
          </div>
        ) : (
          <>
            {/* Results count */}
            <p className="text-sm text-gray-500 mb-4">
              {hasSearch
                ? `${filteredCustomers.length} customers found (of ${total} total)`
                : `${total} customers found`}
            </p>

            {/* Customer Table */}
            <CustomerTable customers={displayedCustomers} />

            {/* Pagination */}
            {totalPages > 1 && (
              <div
                className="flex items-center
                justify-between gap-4 mt-6"
              >
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className="border border-gray-300 bg-white
                  px-4 py-2 rounded-lg disabled:opacity-50"
                >
                  Previous
                </button>

                <p className="text-sm text-gray-600">
                  Page {currentPage} of {totalPages}
                </p>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className="border border-gray-300 bg-white
                  px-4 py-2 rounded-lg disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default ManageCustomers;
