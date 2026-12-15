function RatingStars({
  rating = 0,
  interactive = false,
  onChange,
}) {
  return (
    <div
      className="flex items-center gap-1"
      role="group"
      aria-label="Product rating"
    >
      {[1, 2, 3, 4, 5].map((star) =>
        interactive ? (
          <button
            key={star}
            type="button"
            onClick={() => onChange?.(star)}
            aria-label={`Rate ${star} out of 5 stars`}
            aria-pressed={rating === star}
            className={`text-3xl cursor-pointer transition-transform hover:scale-110 ${
              star <= rating
                ? "text-yellow-500"
                : "text-gray-300 shopnest-empty-star"
            }`}
          >
            ★
          </button>
        ) : (
          <span
            key={star}
            aria-hidden="true"
            className={`text-xl ${
              star <= rating
                ? "text-yellow-500"
                : "text-gray-300 shopnest-empty-star"
            }`}
          >
            ★
          </span>
        )
      )}

      <span className="text-sm text-gray-500 ml-2">
        {rating}/5
      </span>
    </div>
  );
}

export default RatingStars;