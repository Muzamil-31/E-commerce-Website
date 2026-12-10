import { useEffect, useState } from "react";

function SearchBar({ search, setSearch }) {
  const [input, setInput] = useState({ search, value: search });
  if (input.search !== search) {
    setInput({ search, value: search });
  }
  const value = input.value;

  useEffect(() => {
    if (value === search) return;

    const timeout = setTimeout(() => setSearch(value), 250);
    return () => clearTimeout(timeout);
  }, [value, search, setSearch]);

  return (
    <div className="relative w-full">
      <input
        type="search"
        placeholder="Search products..."
        value={value}
        onChange={(e) => setInput({ search, value: e.target.value })}
        className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black"
      />
    </div>
  );
}

export default SearchBar;
