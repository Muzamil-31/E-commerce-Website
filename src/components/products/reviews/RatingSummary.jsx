import RatingStars from "./RatingStars";
import { calculateRating } from "../../../utils/calculateRating";

function RatingSummary({
  reviews = [],
  sampleReviews = [],
  originalRating = 0,
}) {
  const {
    averageRating,
    totalReviews,
    customerReviewCount,
    sampleReviewCount,
    distribution,
  } =
    calculateRating(reviews, sampleReviews);
  const ratingToDisplay =
    totalReviews > 0 ? averageRating : Number(originalRating) || 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border border-gray-200 rounded-xl p-6 mb-8">
      {/* Average rating */}
      <div className="flex flex-col items-center justify-center">
        <h3 className="text-5xl font-bold">{ratingToDisplay.toFixed(1)}</h3>

        <div className="mt-3">
          <RatingStars rating={ratingToDisplay} />
        </div>

        <p className="text-gray-500 mt-2">
          {totalReviews > 0
            ? sampleReviewCount > 0
              ? `Based on ${customerReviewCount} customer and ${sampleReviewCount} sample reviews`
              : `Based on ${customerReviewCount} customer reviews`
            : ratingToDisplay > 0
              ? "Original product rating; individual review count unavailable"
              : "No customer reviews yet"}
        </p>
        {sampleReviewCount === 0 && Number(originalRating) > 0 && (
          <p className="text-sm text-gray-500 mt-1">
            Original product rating: {Number(originalRating).toFixed(1)}/5
          </p>
        )}
      </div>

      {/* Rating distribution */}
      <div className="space-y-3">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = distribution[star];

          const percentage =
            totalReviews > 0 ? (count / totalReviews) * 100 : 0;

          return (
            <div key={star} className="flex items-center gap-3">
              <span className="text-sm w-10">{star} ★</span>

              <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-yellow-500 rounded-full"
                  style={{
                    width: `${percentage}%`,
                  }}
                />
              </div>

              <span className="text-sm text-gray-500 w-8 text-right">
                {count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default RatingSummary;
