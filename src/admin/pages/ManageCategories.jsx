import { useState, useMemo } from "react";

import {
  useAdminCategories,
  useAddCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "../hooks/useCategoryMutations";

import { useProducts } from "../../hooks/useProducts";

import CategoryForm from "../components/categories/CategoryForm";
import CategoryTable from "../components/categories/CategoryTable";

import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";

function ManageCategories() {
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const {
    data: categories = [],
    isPending,
    isError,
    refetch,
  } = useAdminCategories();

  const {
    data: products = [],
    isPending: productsLoading,
    isError: productsError,
    refetch: refetchProducts,
  } = useProducts();

  const addMutation = useAddCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const filteredCategories = useMemo(() => {
    const text = search.trim().toLowerCase();

    return categories.filter(
      (category) =>
        category.name.toLowerCase().includes(text) ||
        category.slug.toLowerCase().includes(text),
    );
  }, [categories, search]);

  const openAddForm = () => {
    setSelectedCategory(null);
    setIsFormOpen(true);
  };

  const openEditForm = (category) => {
    setSelectedCategory(category);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setSelectedCategory(null);
  };

  const handleSubmit = async (category) => {
    if (selectedCategory) {
      await updateMutation.mutateAsync({
        id: selectedCategory.id,
        category,
      });
    } else {
      await addMutation.mutateAsync(category);
    }

    closeForm();
  };

  const handleDelete = async () => {
    if (!categoryToDelete) return;

    try {
      await deleteMutation.mutateAsync(categoryToDelete.id);

      setCategoryToDelete(null);
    } catch {
      // Error handled by mutation hook
    }
  };

  if (isPending || productsLoading) {
    return <Loader />;
  }

  if (isError || productsError) {
    return (
      <ErrorMessage
        message="Failed to load categories or products."
        onRetry={() => {
          refetch();
          refetchProducts();
        }}
      />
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
          <h1 className="text-3xl font-bold">Manage Categories</h1>

          <p className="text-gray-500 mt-2">
            Organize your store product categories.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="bg-black text-white px-5 py-3
          rounded-lg cursor-pointer"
        >
          + Add Category
        </button>
      </div>

      {/* Search */}
      <div
        className="bg-white border border-gray-200
        rounded-xl p-4 mb-6"
      >
        <input
          type="search"
          placeholder="Search categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-300
          rounded-lg px-4 py-3 outline-none"
        />
      </div>

      <p className="text-sm text-gray-500 mb-4">
        {filteredCategories.length} categories found
      </p>

      {/* Category Table */}
      <CategoryTable
        categories={filteredCategories}
        products={products}
        onEdit={openEditForm}
        onDelete={setCategoryToDelete}
        isDeleting={deleteMutation.isPending}
      />

      {/* Add and Edit Modal */}
      {isFormOpen && (
        <CategoryForm
          category={selectedCategory}
          onSubmit={handleSubmit}
          onClose={closeForm}
          isPending={addMutation.isPending || updateMutation.isPending}
        />
      )}

      {/* Delete Confirmation */}
      {categoryToDelete && (
        <div
          className="fixed inset-0 bg-black/50
          z-[100] flex items-center justify-center p-4"
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-category-title"
            className="bg-white shopnest-popup rounded-xl p-6 w-full max-w-md"
          >
            <h2 id="delete-category-title" className="text-xl font-bold">
              Delete Category
            </h2>

            <p className="text-gray-600 mt-4">
              Are you sure you want to delete
              <strong> {categoryToDelete.name}</strong>?
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setCategoryToDelete(null)}
                disabled={deleteMutation.isPending}
                className="border border-gray-300
                px-5 py-2 rounded-lg cursor-pointer"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="bg-red-600 text-white px-5 py-2
                rounded-lg cursor-pointer disabled:opacity-50"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ManageCategories;
