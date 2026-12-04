import { FiCheck, FiX, FiTrash2 } from "react-icons/fi";
import { Link } from "react-router-dom";

import RatingStars from "../../../components/products/reviews/RatingStars";

import {
  REVIEW_STATUS,
  REVIEW_STATUS_COLORS,
} from "../../../utils/reviewStatus";

function ReviewTable({ reviews = [], productMap, onAction, isPending }) {
  if (reviews.length === 0) {
    return (
      <div className="bg-white rounded-xl border p-10 text-center">
        <p className="text-gray-500">No reviews found.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-100">
          <tr>
            {[
              "Product",
              "Customer",
              "Rating",
              "Review",
              "Status",
              "Date",
              "Actions",
            ].map((heading) => (
              <th
                key={heading}
                scope="col"
                className="p-4 font-semibold whitespace-nowrap"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {reviews.map((review) => {
            const product = productMap.get(String(review.productId));

            const date = review.createdAt
              ?.toDate?.()
              .toLocaleDateString("en-IN");

            return (
              <tr
                key={review.id}
                className="border-t border-gray-200 hover:bg-gray-50"
              >
                <td className="p-4">
                  <div className="flex items-center gap-3 min-w-40">
                    {product?.thumbnail && (
                      <img
                        src={product.thumbnail}
                        alt=""
                        loading="lazy"
                        className="w-12 h-12 object-contain rounded bg-gray-100"
                      />
                    )}

                    {product ? (
                      <Link
                        to={`/products/${review.productId}`}
                        className="font-medium hover:underline"
                      >
                        {product.title}
                      </Link>
                    ) : (
                      <span>Deleted product</span>
                    )}
                  </div>
                </td>

                <td className="p-4 whitespace-nowrap">
                  {review.reviewerName || "Customer"}
                </td>

                <td className="p-4">
                  <RatingStars rating={review.rating} />
                </td>

                <td className="p-4">
                  <p className="min-w-48 max-w-xs wrap-break-word">
                    {review.comment}
                  </p>
                </td>

                <td className="p-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      REVIEW_STATUS_COLORS[review.status] ||
                      "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {review.status}
                  </span>
                </td>

                <td className="p-4 whitespace-nowrap">{date || "—"}</td>

                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      title="Approve review"
                      aria-label="Approve review"
                      disabled={
                        isPending || review.status === REVIEW_STATUS.APPROVED
                      }
                      onClick={() => onAction(review, "Approved")}
                      className="p-2 rounded-lg bg-green-100 text-green-700 disabled:opacity-40"
                    >
                      <FiCheck size={18} />
                    </button>

                    <button
                      type="button"
                      title="Reject review"
                      aria-label="Reject review"
                      disabled={
                        isPending || review.status === REVIEW_STATUS.REJECTED
                      }
                      onClick={() => onAction(review, "Rejected")}
                      className="p-2 rounded-lg bg-yellow-100 text-yellow-700 disabled:opacity-40"
                    >
                      <FiX size={18} />
                    </button>

                    <button
                      type="button"
                      title="Delete review"
                      aria-label="Delete review"
                      disabled={isPending}
                      onClick={() => onAction(review, "Delete")}
                      className="p-2 rounded-lg bg-red-100 text-red-700 disabled:opacity-40"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default ReviewTable;
