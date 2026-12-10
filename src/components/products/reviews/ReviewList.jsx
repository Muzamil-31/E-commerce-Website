import ReviewCard from "./ReviewCard";

function ReviewList({ reviews = [] }) {
  const safeReviews = Array.isArray(reviews) ? reviews : [];

  if (safeReviews.length === 0) {
    return <p className="text-gray-500">No reviews available.</p>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {safeReviews.map((review, index) => (
        <ReviewCard
          key={review.id || `${review.reviewerEmail}-${index}`}
          review={review}
          isSample={review.isImportedReview}
        />
      ))}
    </div>
  );
}

export default ReviewList;
