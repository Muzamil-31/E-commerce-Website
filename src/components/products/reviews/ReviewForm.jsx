import { Formik, Form, Field, ErrorMessage } from "formik";

import RatingStars from "./RatingStars";
import { reviewValidation } from "../../../validation/reviewValidation";

function ReviewForm({ existingReview, onSubmit, isPending, onCancel }) {
  const initialValues = {
    rating: existingReview?.rating || 0,
    comment: existingReview?.comment || "",
  };

  return (
    <div className="border border-gray-200 rounded-xl p-6 mb-8">
      <h3 className="text-xl font-semibold mb-2">
        {existingReview ? "Edit Your Review" : "Write a Review"}
      </h3>

      <p className="text-sm text-gray-500 mb-6">
        Share your experience with this product.
      </p>

      <Formik
        initialValues={initialValues}
        validationSchema={reviewValidation}
        enableReinitialize
        onSubmit={async (values, { resetForm }) => {
          try {
            await onSubmit(values);
            resetForm();
          } catch {
            // Error notification is handled by mutation hook
          }
        }}
      >
        {({ values, setFieldValue, isSubmitting }) => (
          <Form className="space-y-5">
            <div>
              <p className="font-medium mb-2">Overall Rating</p>

              <RatingStars
                rating={values.rating}
                interactive
                onChange={(rating) => setFieldValue("rating", rating)}
              />

              <ErrorMessage
                name="rating"
                component="p"
                className="text-red-500 text-sm mt-1"
              />
            </div>

            <div>
              <label htmlFor="comment" className="block font-medium mb-2">
                Your Review
              </label>

              <Field
                as="textarea"
                id="comment"
                name="comment"
                rows={5}
                maxLength={500}
                placeholder="Write about your experience..."
                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-black resize-none"
              />

              <p className="text-sm text-gray-500 text-right">
                {values.comment.length}/500
              </p>

              <ErrorMessage
                name="comment"
                component="p"
                className="text-red-500 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={isSubmitting || isPending}
                className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 disabled:opacity-50"
              >
                {isSubmitting || isPending
                  ? "Submitting..."
                  : existingReview
                    ? "Update Review"
                    : "Submit Review"}
              </button>

              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={isSubmitting || isPending}
                  className="border border-gray-300 px-6 py-3 rounded-lg"
                >
                  Cancel
                </button>
              )}
            </div>

            <p className="text-xs text-gray-500">
              Your review will be published after admin approval.
            </p>
          </Form>
        )}
      </Formik>
    </div>
  );
}

export default ReviewForm;
