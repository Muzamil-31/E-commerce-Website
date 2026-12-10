import RatingStars from "./RatingStars";

function ReviewCard({ review, isSample = false }) {
  const reviewerName = review.reviewerName || "Customer";

  const reviewDate =
    review.createdAt?.toDate?.() ||
    (review.date ? new Date(review.date) : null);

  return (
    <div className="border border-gray-200 rounded-xl p-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-xl font-bold">
          {reviewerName.charAt(0).toUpperCase()}
        </div>

        <div>
          <h3 className="font-semibold">{reviewerName}</h3>

          {isSample && (
            <p className="text-xs text-amber-700 font-medium">
              Imported review
            </p>
          )}

          <p className="text-sm text-gray-500">
            {reviewDate ? reviewDate.toLocaleDateString("en-IN") : ""}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <RatingStars rating={review.rating} />
      </div>

      <p className="text-gray-600 mt-4">{review.comment}</p>
    </div>
  );
}

export default ReviewCard;
