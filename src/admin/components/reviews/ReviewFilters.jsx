import { REVIEW_STATUS } from "../../../utils/reviewStatus";

function ReviewFilters({
  search,
  status,
  rating,
  onSearchChange,
  onStatusChange,
  onRatingChange,
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <input
        type="search"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        aria-label="Search reviews"
        placeholder="Search products or customers..."
        className="border border-gray-300 rounded-lg px-4 py-3"
      />

      <select
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        aria-label="Filter by review status"
        className="border border-gray-300 rounded-lg px-4 py-3"
      >
        <option value="All">All Statuses</option>

        {Object.values(REVIEW_STATUS).map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <select
        value={rating}
        onChange={(event) => onRatingChange(event.target.value)}
        aria-label="Filter by rating"
        className="border border-gray-300 rounded-lg px-4 py-3"
      >
        <option value="All">All Ratings</option>

        {[5, 4, 3, 2, 1].map((star) => (
          <option key={star} value={star}>
            {star} {star === 1 ? "Star" : "Stars"}
          </option>
        ))}
      </select>
    </div>
  );
}

export default ReviewFilters;
