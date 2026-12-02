function SearchBar({ search, setSearch }) {
  return (
    <div className="relative w-full">
      <input
        type="search"
        placeholder="Search products..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black"
      />
    </div>
  );
}

export default SearchBar;
