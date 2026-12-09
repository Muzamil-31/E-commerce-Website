function Pagination({
  currentPage,
  totalPages,
  setCurrentPage
}) {
  const pageCount = Number.isInteger(totalPages) && totalPages > 0
    ? totalPages
    : 1;
  const page = Number.isInteger(currentPage)
    ? Math.min(Math.max(currentPage, 1), pageCount)
    : 1;

  if (pageCount <= 1) return null;

  return (
    <div className="flex flex-wrap justify-center items-center gap-2 mt-10">

      <button
        type="button"
        onClick={() => setCurrentPage(page - 1)}
        disabled={page <= 1}
        className="border px-4 py-2 rounded-lg disabled:opacity-40 cursor-pointer"
      >
        Previous
      </button>

      {Array.from({ length: pageCount }, (_, index) => (
        <button
          key={index + 1}
          type="button"
          onClick={() => setCurrentPage(index + 1)}
          aria-current={page === index + 1 ? "page" : undefined}
          className={`px-4 py-2 rounded-lg cursor-pointer ${
            page === index + 1
              ? "bg-black text-white"
              : "border border-gray-300"
          }`}
        >
          {index + 1}
        </button>
      ))}

      <button
        type="button"
        onClick={() => setCurrentPage(page + 1)}
        disabled={page >= pageCount}
        className="border px-4 py-2 rounded-lg disabled:opacity-40 cursor-pointer"
      >
        Next
      </button>

    </div>
  );
}

export default Pagination;