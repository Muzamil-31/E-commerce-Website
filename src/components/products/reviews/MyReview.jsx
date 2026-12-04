import RatingStars from "./RatingStars";
import { REVIEW_STATUS_COLORS } from "../../../utils/reviewStatus";

function MyReview({ review, onEdit, onDelete, isDeleting }) {
  return (
    <div className="border border-gray-200 rounded-xl p-6 mb-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="text-lg font-semibold">Your Review</h3>

        <span
          className={`px-3 py-1 rounded-full text-sm ${
            REVIEW_STATUS_COLORS[review.status] || "bg-gray-100 text-gray-600"
          }`}
        >
          {review.status}
        </span>
      </div>

      <RatingStars rating={review.rating} />

      <p className="text-gray-600 my-4">{review.comment}</p>

      {review.status === "Pending" && (
        <p className="text-sm text-yellow-700 mb-4">
          Your review is waiting for admin approval.
        </p>
      )}

      {review.status === "Rejected" && (
        <p className="text-sm text-red-600 mb-4">
          Your review was not approved. You can edit and resubmit it.
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onEdit}
          disabled={isDeleting}
          className="border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-100"
        >
          Edit Review
        </button>

        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          className="bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 disabled:opacity-50"
        >
          {isDeleting ? "Deleting..." : "Delete Review"}
        </button>
      </div>
    </div>
  );
}

export default MyReview;
