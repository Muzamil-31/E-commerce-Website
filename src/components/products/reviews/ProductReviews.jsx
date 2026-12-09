import { useState } from "react";
import { Link } from "react-router-dom";
import RatingSummary from "./RatingSummary";
import ReviewForm from "./ReviewForm";
import ReviewList from "./ReviewList";
import MyReview from "./MyReview";

import { useAuth } from "../../../hooks/useAuth";

import {
  useProductReviews,
  useMyReview,
  useReviewEligibility,
  useAddReview,
  useUpdateReview,
  useDeleteReview,
} from "../../../hooks/useReviews";
import {
  calculateRating,
  getSampleReviews,
} from "../../../utils/calculateRating";

function ProductReviews({ productId, reviews = [], originalRating = 0 }) {
  const { user, loading } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const {
    data: approvedReviews = [],
    isPending: reviewsLoading,
    isError: reviewsError,
    refetch: refetchReviews,
  } = useProductReviews(productId);

  const {
    data: myReview,
    isPending: myReviewLoading,
    isError: myReviewError,
  } = useMyReview(productId);

  const {
    data: eligibleOrder,
    isPending: eligibilityLoading,
    isError: eligibilityError,
  } = useReviewEligibility(productId);
 


  const addReviewMutation = useAddReview();
  const updateReviewMutation = useUpdateReview();
  const deleteReviewMutation = useDeleteReview();

  const importedReviews = getSampleReviews(reviews);

  const safeApprovedReviews = Array.isArray(approvedReviews)
    ? approvedReviews
    : [];
  const ratingSummary = calculateRating(safeApprovedReviews, importedReviews);

  const handleAddReview = async (values) => {
    await addReviewMutation.mutateAsync({
      productId,
      ...values,
    });
  };

  const handleUpdateReview = async (values) => {
    await updateReviewMutation.mutateAsync({
      id: myReview.id,
      ...values,
    });

    setIsEditing(false);
  };

  const handleDeleteReview = async () => {
    try {
      await deleteReviewMutation.mutateAsync(myReview.id);

      setShowDeleteConfirm(false);
      setIsEditing(false);
    } catch {
      // Error notification handled by mutation hook
    }
  };

  return (
    <section className="mt-16 border-t border-gray-200 pt-10">
      <h2 className="text-3xl font-bold mb-2">Customer Reviews</h2>

      <p className="text-gray-500 mb-8">
        {reviewsLoading
          ? "Loading customer reviews..."
          : reviewsError
            ? "Customer review count unavailable"
            : `${ratingSummary.customerReviewCount} customer reviews`}
        {!reviewsLoading &&
          !reviewsError &&
          ratingSummary.sampleReviewCount > 0 &&
          ` · ${ratingSummary.sampleReviewCount} sample reviews`}
      </p>

      {/* Customer review actions */}
      {loading ? (
        <p className="text-gray-500 mb-6">Checking authentication...</p>
      ) : !user ? (
        <div className="bg-gray-100 rounded-xl p-5 mb-8">
          <p>
            Please{" "}
            <Link
              to="/login"
              state={{ from: `/products/${productId}` }}
              className="font-semibold underline"
            >
              login
            </Link>{" "}
            to write a review.
          </p>
        </div>
      ) : myReviewError ? (
        <p className="text-red-500 mb-6">Unable to load your review.</p>
      ) : myReviewLoading ? (
        <p className="text-gray-500 mb-6">Loading your review...</p>
      ) : myReview ? (
        isEditing ? (
          <ReviewForm
            existingReview={myReview}
            onSubmit={handleUpdateReview}
            isPending={updateReviewMutation.isPending}
            onCancel={() => setIsEditing(false)}
          />
        ) : (
          <MyReview
            review={myReview}
            onEdit={() => setIsEditing(true)}
            onDelete={() => setShowDeleteConfirm(true)}
            isDeleting={deleteReviewMutation.isPending}
          />
        )
      ) : eligibilityError ? (
        <p className="text-red-500 mb-6">
          Unable to verify purchase eligibility.
        </p>
      ) : eligibilityLoading ? (
        <p className="text-gray-500 mb-6">Checking your purchase history...</p>
      ) : eligibleOrder ? (
        <ReviewForm
          onSubmit={handleAddReview}
          isPending={addReviewMutation.isPending}
        />
      ) : (
        <div className="bg-gray-100 rounded-xl p-5 mb-8">
          <p className="text-gray-600">
            Only customers who have purchased and received this product can
            submit a review.
          </p>
        </div>
      )}

      {/* Delete confirmation */}
      {showDeleteConfirm && myReview && (
        <div className="border border-red-200 bg-red-50 rounded-xl p-5 mb-8">
          <h3 className="font-semibold text-red-700">Delete your review?</h3>

          <p className="text-sm text-gray-600 mt-2">
            This action cannot be undone.
          </p>

          <div className="flex gap-3 mt-4">
            <button
              onClick={handleDeleteReview}
              disabled={deleteReviewMutation.isPending}
              className="bg-red-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
            >
              {deleteReviewMutation.isPending
                ? "Deleting..."
                : "Confirm Delete"}
            </button>

            <button
              onClick={() => setShowDeleteConfirm(false)}
              disabled={deleteReviewMutation.isPending}
              className="border border-gray-300 px-4 py-2 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Approved customer reviews */}
      {reviewsLoading ? (
        <p className="text-gray-500">Loading reviews...</p>
      ) : reviewsError ? (
        <div className="mb-6">
          <p className="text-red-500">Failed to load customer reviews.</p>

          <button onClick={() => refetchReviews()} className="underline mt-2">
            Try again
          </button>
        </div>
      ) : (
        <>
          <RatingSummary
            reviews={safeApprovedReviews}
            sampleReviews={importedReviews}
            originalRating={originalRating}
          />

          <ReviewList reviews={safeApprovedReviews} />
        </>
      )}

      {/* Existing imported reviews */}
      {importedReviews.length > 0 && (
        <div className="mt-10">
          <h3 className="text-xl font-semibold mb-2">Sample Reviews</h3>

          <p className="text-sm text-gray-500 mb-5">
            Demonstration reviews imported with the product catalogue.
          </p>

          <ReviewList reviews={importedReviews} isSample />
        </div>
      )}
    </section>
  );
}

export default ProductReviews;
