function Pagination({
  currentPage,
  totalPages,
  setCurrentPage
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-wrap justify-center items-center gap-2 mt-10">

      <button
        onClick={() => setCurrentPage(currentPage - 1)}
        disabled={currentPage === 1}
        className="border px-4 py-2 rounded-lg disabled:opacity-40 cursor-pointer"
      >
        Previous
      </button>

      {Array.from({ length: totalPages }, (_, index) => (
        <button
          key={index}
          onClick={() => setCurrentPage(index + 1)}
          className={`px-4 py-2 rounded-lg cursor-pointer ${
            currentPage === index + 1
              ? "bg-black text-white"
              : "border border-gray-300"
          }`}
        >
          {index + 1}
        </button>
      ))}

      <button
        onClick={() => setCurrentPage(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="border px-4 py-2 rounded-lg disabled:opacity-40 cursor-pointer"
      >
        Next
      </button>

    </div>
  );
}

export default Pagination;