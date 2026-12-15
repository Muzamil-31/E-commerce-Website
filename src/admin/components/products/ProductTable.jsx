import { formatPrice } from "../../../utils/formatPrice";
import { Link } from "react-router-dom";
function ProductTable({ products = [], onDelete, isDeleting }) {
  return (
    <div
      className="bg-white border border-gray-200
      rounded-xl overflow-x-auto"
    >
      <table className="w-full text-left whitespace-nowrap">
        <thead className="bg-gray-100 text-sm">
          <tr>
            <th className="p-4">Product</th>
            <th className="p-4">Category</th>
            <th className="p-4">Price</th>
            <th className="p-4">Stock</th>
            <th className="p-4">Rating</th>
            <th className="p-4">Status</th>
            <th className="p-4">Actions</th>
          </tr>
        </thead>

        <tbody>
          {products.map((product) => (
            <tr
              key={product.id}
              className="border-b border-gray-100 hover:bg-gray-50"
            >
              {/* Product */}
              <td className="p-4">
                <div className="flex items-center gap-3">
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    loading="lazy"
                    className="w-14 h-14 object-contain
                    bg-gray-100 rounded-lg"
                  />

                  <div>
                    <p className="font-medium">{product.title}</p>

                    <p className="text-xs text-gray-500">
                      {product.brand || "No brand"}
                    </p>
                  </div>
                </div>
              </td>

              {/* Category */}
              <td className="p-4 capitalize">{product.category}</td>

              {/* Price */}
              <td className="p-4 shopnest-price">{formatPrice(product.price)}</td>

              {/* Stock */}
              <td className="p-4">{product.stock}</td>

              {/* Rating */}
              <td className="p-4 text-yellow-600 shopnest-rating">★ {product.rating}</td>

              {/* Status */}
              <td className="p-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    product.stock === 0
                      ? "bg-red-100 text-red-700"
                      : product.stock <= 10
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-green-100 text-green-700"
                  }`}
                >
                  {product.stock === 0
                    ? "Out of Stock"
                    : product.stock <= 10
                      ? "Low Stock"
                      : "In Stock"}
                </span>
              </td>

              {/* Actions */}
              <td className="p-4">
                <div className="flex gap-2">
                  <Link
                    to={`/admin/products/edit/${product.id}`}
                    className="border border-gray-300
      px-3 py-1 rounded-lg hover:bg-gray-100"
                  >
                    Edit
                  </Link>

                  <button
                    onClick={() => onDelete(product)}
                    disabled={isDeleting}
                    className="bg-red-50 text-red-600
      px-3 py-1 rounded-lg cursor-pointer
      hover:bg-red-100 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {products.length === 0 && (
        <p className="text-center text-gray-500 py-10">No products found.</p>
      )}
    </div>
  );
}

export default ProductTable;
