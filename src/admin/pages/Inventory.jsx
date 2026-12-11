import { useState, useMemo } from "react";

import { useProducts } from "../../hooks/useProducts";
import { usePagination } from "../../hooks/usePagination";
import { useUpdateStock } from "../hooks/useInventory";
import { useDebounce } from "../../hooks/useDebounce";
import StatCard from "../components/common/StatCard";
import InventoryTable from "../components/inventory/InventoryTable";
import StockModal from "../components/inventory/StockModal";

import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";

function Inventory() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const debouncedSearch = useDebounce(search, 300);
  const { data: products = [], isPending, isError, refetch } = useProducts();

  const stockMutation = useUpdateStock();

  // Inventory statistics
  const stats = useMemo(() => {
    return {
      totalUnits: products.reduce((total, product) => total + product.stock, 0),

      inStock: products.filter((product) => product.stock > 10).length,

      lowStock: products.filter(
        (product) => product.stock > 0 && product.stock <= 10,
      ).length,

      outOfStock: products.filter((product) => product.stock === 0).length,
    };
  }, [products]);

  // Search and filter
  // Search and filter
  const filteredProducts = useMemo(() => {
    const text = debouncedSearch.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        product.title.toLowerCase().includes(text) ||
        (product.brand || "").toLowerCase().includes(text);

      const matchesStatus =
        !status ||
        (status === "in-stock" && product.stock > 10) ||
        (status === "low-stock" && product.stock > 0 && product.stock <= 10) ||
        (status === "out-of-stock" && product.stock === 0);

      return matchesSearch && matchesStatus;
    });
  }, [products, debouncedSearch, status]);

  const { currentPage, setCurrentPage, totalPages, paginatedItems } =
    usePagination(filteredProducts, 10);

  // Update stock
  const handleUpdateStock = async (values) => {
    await stockMutation.mutateAsync(values);

    setSelectedProduct(null);
  };

  if (isPending) {
    return <Loader />;
  }

  if (isError) {
    return (
      <ErrorMessage message="Failed to load inventory." onRetry={refetch} />
    );
  }

  return (
    <section>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Inventory Management</h1>

        <p className="text-gray-500 mt-2">
          Monitor and manage your product stock.
        </p>
      </div>

      {/* Statistics */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2
        xl:grid-cols-4 gap-6 mb-8"
      >
        <StatCard
          title="Total Units"
          value={stats.totalUnits}
          description="Available inventory quantity"
        />

        <StatCard
          title="In Stock"
          value={stats.inStock}
          description="Products with more than 10 units"
        />

        <StatCard
          title="Low Stock"
          value={stats.lowStock}
          description="Products with 1 to 10 units"
        />

        <StatCard
          title="Out of Stock"
          value={stats.outOfStock}
          description="Products with zero stock"
        />
      </div>

      {/* Search and Filter */}
      <div
        className="bg-white border border-gray-200
        rounded-xl p-4 mb-6 flex flex-col md:flex-row gap-4"
      >
        <input
          type="search"
          placeholder="Search products or brands..."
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

          <option value="in-stock">In Stock</option>

          <option value="low-stock">Low Stock</option>

          <option value="out-of-stock">Out of Stock</option>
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
        {filteredProducts.length} products found
      </p>

      {/* Inventory Table */}
      <InventoryTable products={paginatedItems} onUpdate={setSelectedProduct} />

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

      {/* Update Stock Modal */}
      {selectedProduct && (
        <StockModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onSubmit={handleUpdateStock}
          isPending={stockMutation.isPending}
        />
      )}
    </section>
  );
}

export default Inventory;
