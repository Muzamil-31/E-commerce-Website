import { useState, useMemo } from "react";

import { useProducts, useCategories } from "../../hooks/useProducts";
import { useDebounce } from "../../hooks/useDebounce";
import { usePagination } from "../../hooks/usePagination";
import { Link } from "react-router-dom";
import { useDeleteProduct } from "../hooks/useProductMutations";
import DeleteModal from "../components/common/DeleteModal";
import ProductTable from "../components/products/ProductTable";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";

function ManageProducts() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const { data: products = [], isPending, isError, refetch } = useProducts();

  const { data: categories = [] } = useCategories();
  const [selectedProduct, setSelectedProduct] = useState(null);

  const { mutateAsync: deleteProduct, isPending: isDeleting } =
    useDeleteProduct();

  const handleDelete = async () => {
    if (!selectedProduct) return;

    try {
      await deleteProduct(selectedProduct.id);

      setSelectedProduct(null);
    } catch {
      // Error toast handled by mutation hook
    }
  };
  const filteredProducts = useMemo(() => {
    const searchText = debouncedSearch.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        product.title.toLowerCase().includes(searchText) ||
        (product.brand || "").toLowerCase().includes(searchText);

      const matchesCategory = !category || product.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [products, debouncedSearch, category]);

  const { currentPage, setCurrentPage, totalPages, paginatedItems } =
    usePagination(filteredProducts, 10);

  if (isPending) {
    return <Loader />;
  }

  if (isError) {
    return (
      <ErrorMessage message="Failed to load products." onRetry={refetch} />
    );
  }

  return (
    <section>
      {/* Header */}
      <div
        className="flex flex-wrap items-center
        justify-between gap-4 mb-8"
      >
        <div>
          <h1 className="text-3xl font-bold">Manage Products</h1>

          <p className="text-gray-500 mt-2">
            Manage your store catalogue and inventory.
          </p>
        </div>

        <Link
          to="/admin/products/add"
          className="bg-black text-white px-5 py-3 rounded-lg"
        >
          + Add Product
        </Link>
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
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setCurrentPage(1);
          }}
          className="border border-gray-300
          rounded-lg px-4 py-3"
        >
          <option value="">All Categories</option>

          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <button
          onClick={() => refetch()}
          className="border border-gray-300
          px-4 py-3 rounded-lg cursor-pointer"
        >
          Refresh
        </button>
      </div>

      {/* Product Count */}
      <p className="text-sm text-gray-500 mb-4">
        {filteredProducts.length} products found
      </p>

      {/* Product Table */}
      <ProductTable
        products={paginatedItems}
        onDelete={setSelectedProduct}
        isDeleting={isDeleting}
      />
      {/* Pagination */}
      {totalPages > 1 && (
        <div
          className="flex items-center justify-between
          gap-4 mt-6"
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
      <DeleteModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
      />
    </section>
  );
}

export default ManageProducts;
