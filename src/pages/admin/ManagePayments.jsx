import { useState, useMemo } from "react";

import { useAdminPayments } from "../../hooks/useAdminPayments";

import PaymentStats from "../../admin/components/payments/PaymentStats";
import PaymentFilters from "../../admin/components/payments/PaymentFilters";
import PaymentTable from "../../admin/components/payments/PaymentTable";
import VerifyPaymentModal from "../../admin/components/payments/VerifyPaymentModal";
function ManagePayments() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selectedPayment, setSelectedPayment] = useState(null);
  const {
    data: payments = [],
    isPending,
    isError,
    isFetching,
    error,
    refetch,
  } = useAdminPayments();

  const filteredPayments = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesSearch =
        (payment.orderId || "").toLowerCase().includes(searchValue) ||
        (payment.transactionReference || "")
          .toLowerCase()
          .includes(searchValue);

      const matchesStatus = !status || payment.paymentStatus === status;

      return matchesSearch && matchesStatus;
    });
  }, [payments, search, status]);

  if (isPending) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-gray-200 border-t-black rounded-full animate-spin mx-auto" />

          <p className="text-sm text-gray-500 mt-4">Loading payments...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-white border border-red-200 rounded-xl p-10 text-center">
        <h2 className="text-xl font-semibold text-red-600">
          Failed to load payments
        </h2>

        <p className="text-sm text-gray-500 mt-3">{error?.message}</p>

        <button
          onClick={() => refetch()}
          className="bg-black text-white rounded-lg px-6 py-3 mt-5 cursor-pointer"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Payment Management</h1>

        <p className="text-sm text-gray-500 mt-2">
          Monitor customer payments and transaction references.
        </p>
      </div>

      {/* Payment Statistics */}
      <PaymentStats payments={payments} />

      {/* Payment Filters */}
      <PaymentFilters
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        onRefresh={() => refetch()}
        isFetching={isFetching}
      />

      {/* Result Count */}
      <p className="text-sm text-gray-500">
        Showing {filteredPayments.length} of {payments.length} payments
      </p>

      {/* Payment Table */}
      <PaymentTable payments={filteredPayments} onVerify={setSelectedPayment} />

      {selectedPayment && (
        <VerifyPaymentModal
          key={selectedPayment.id}
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
        />
      )}
    </section>
  );
}

export default ManagePayments;
