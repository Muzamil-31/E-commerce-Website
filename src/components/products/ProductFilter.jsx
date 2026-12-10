import { formatPrice } from "../../utils/formatPrice";
function ProductFilter({
  categories,
  category,
  setCategory,
  maxPrice,
  setMaxPrice,
  priceLimit,
  rating,
  setRating,
  resetFilters,
}) {
  return (
    <aside className="border border-gray-200 rounded-xl p-5 h-fit">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Filters</h2>

        <button
          onClick={resetFilters}
          className="text-sm text-red-500 cursor-pointer"
        >
          Reset
        </button>
      </div>

      {/* Category Filter */}
      <div className="mb-6">
        <h3 className="font-semibold mb-3">Category</h3>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full border border-gray-300 rounded-lg p-2 capitalize"
        >
          <option value="">All Categories</option>

          {categories.map((item) => (
            <option key={item} value={item}>
              {item.replaceAll("-", " ")}
            </option>
          ))}
        </select>
      </div>

      {/* Price Filter */}
      <div className="mb-6">
        <h3 className="font-semibold mb-3">Price Range</h3>

        <input
          type="range"
          min="0"
          max={priceLimit}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-black"
        />

        <div className="flex justify-between text-sm text-gray-500 mt-2">
          <span>{formatPrice(0)}</span>
          <span>{formatPrice(maxPrice)}</span>
        </div>
      </div>

      {/* Rating Filter */}
      <div>
        <h3 className="font-semibold mb-3">Minimum Rating</h3>

        <select
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          className="w-full border border-gray-300 rounded-lg p-2"
        >
          <option value={0}>All Ratings</option>
          <option value={3}>3 Stars & Above</option>
          <option value={4}>4 Stars & Above</option>
          <option value={4.5}>4.5 Stars & Above</option>
        </select>
      </div>
    </aside>
  );
}

export default ProductFilter;
