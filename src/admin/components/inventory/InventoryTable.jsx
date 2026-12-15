import { formatPrice } from "../../../utils/formatPrice";

function InventoryTable({ products = [], onUpdate }) {
  return (
    <div
      className="bg-white border border-gray-200
      rounded-xl overflow-x-auto"
    >
      <table className="w-full text-left whitespace-nowrap">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-4">Product</th>
            <th className="p-4">Category</th>
            <th className="p-4">Price</th>
            <th className="p-4">Stock</th>
            <th className="p-4">Status</th>
            <th className="p-4">Action</th>
          </tr>
        </thead>

        <tbody>
          {products.map((product) => (
            <tr
              key={product.id}
              className="border-b border-gray-100 hover:bg-gray-50"
            >
              <td className="p-4">
                <div className="flex items-center gap-3">
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    loading="lazy"
                    className="w-14 h-14 object-contain
                    bg-gray-100 rounded-lg"
                  />

                  <span className="font-medium">{product.title}</span>
                </div>
              </td>

              <td className="p-4 capitalize">{product.category}</td>

              <td className="p-4 shopnest-price">{formatPrice(product.price)}</td>

              <td className="p-4 font-semibold">{product.stock}</td>

              <td className="p-4">
                <span
                  className={`px-3 py-1 rounded-full
                  text-xs font-medium ${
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

              <td className="p-4">
                <button
                  onClick={() => onUpdate(product)}
                  className="bg-black text-white px-4
                  py-2 rounded-lg text-sm cursor-pointer"
                >
                  Update Stock
                </button>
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

export default InventoryTable;
