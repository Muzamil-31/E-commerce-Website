import { FiSearch, FiRefreshCcw } from "react-icons/fi";

function PaymentFilters({
  search,
  setSearch,
  status,
  setStatus,
  onRefresh,
  isFetching,
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <FiSearch
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
            aria-hidden="true"
          />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID or transaction reference..."
            aria-label="Search payments"
            className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-3 text-sm"
          />
        </div>

        {/* Status Filter */}
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter payment status"
          className="border border-gray-300 rounded-lg px-4 py-3 text-sm"
        >
          <option value="">All Payments</option>
          <option value="Pending">Pending</option>
          <option value="Verification Pending">Verification Pending</option>
          <option value="Paid">Paid</option>
          <option value="Not Received">Not Received</option>
          <option value="Refunded">Refunded</option>
        </select>

        {/* Refresh */}
        <button
          onClick={onRefresh}
          disabled={isFetching}
          className="flex items-center justify-center gap-2 border border-gray-300 rounded-lg px-5 py-3 text-sm cursor-pointer disabled:opacity-50"
        >
          <FiRefreshCcw
            className={isFetching ? "animate-spin" : ""}
            aria-hidden="true"
          />
          Refresh
        </button>
      </div>
    </div>
  );
}

export default PaymentFilters;
