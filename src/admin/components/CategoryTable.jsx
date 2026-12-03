function CategoryTable({
  categories = [],
  products = [],
  onEdit,
  onDelete,
  isDeleting,
}) {
  return (
    <div
      className="bg-white border border-gray-200
      rounded-xl overflow-x-auto"
    >
      <table className="w-full text-left whitespace-nowrap">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-4">Category</th>
            <th className="p-4">Slug</th>
            <th className="p-4">Products</th>
            <th className="p-4">Actions</th>
          </tr>
        </thead>

        <tbody>
          {categories.map((category) => {
            const productCount = products.filter(
              (product) => product.category === category.slug,
            ).length;

            return (
              <tr
                key={category.id}
                className="border-b border-gray-100 hover:bg-gray-50"
              >
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    {category.image ? (
                      <img
                        src={category.image}
                        alt={category.name}
                        className="w-12 h-12 object-contain rounded-lg"
                      />
                    ) : (
                      <div
                        className="w-12 h-12 bg-gray-100
                        rounded-lg flex items-center justify-center
                        font-bold"
                      >
                        {category.name.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <span className="font-medium">{category.name}</span>
                  </div>
                </td>

                <td className="p-4 text-gray-500">{category.slug}</td>

                <td className="p-4">{productCount}</td>

                <td className="p-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => onEdit(category)}
                      className="border border-gray-300
                      px-3 py-1 rounded-lg cursor-pointer"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => onDelete(category)}
                      disabled={isDeleting || productCount > 0}
                      title={
                        productCount > 0
                          ? "Remove or reassign products first"
                          : "Delete category"
                      }
                      className="bg-red-50 text-red-600
                      px-3 py-1 rounded-lg cursor-pointer
                      disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {categories.length === 0 && (
        <p className="text-center text-gray-500 py-10">No categories found.</p>
      )}
    </div>
  );
}

export default CategoryTable;
