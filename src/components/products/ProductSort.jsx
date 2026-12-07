function ProductSort({ sort, setSort }) {
  return (
    <select
      value={sort}
      onChange={(e) => setSort(e.target.value)}
      className="border border-gray-300 rounded-lg px-4 py-3"
    >
      <option value="">Default Sorting</option>

      <option value="newest">Newest Arrivals</option>

      <option value="price-low">Price: Low to High</option>

      <option value="price-high">Price: High to Low</option>

      <option value="rating">Highest Rated</option>

      <option value="name-asc">Name: A to Z</option>

      <option value="name-desc">Name: Z to A</option>
    </select>
  );
}

export default ProductSort;
