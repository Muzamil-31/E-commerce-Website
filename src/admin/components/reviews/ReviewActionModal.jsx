function ReviewActionModal({ review, action, onConfirm, onClose, isPending }) {
  if (!review) return null;

  const messages = {
    Approved: {
      title: "Approve Review",
      description:
        "This review will become publicly visible on the product page.",
      button: "Approve",
      color: "bg-green-600 hover:bg-green-700",
    },

    Rejected: {
      title: "Reject Review",
      description: "This review will be hidden from the public product page.",
      button: "Reject",
      color: "bg-yellow-600 hover:bg-yellow-700",
    },

    Delete: {
      title: "Delete Review",
      description: "This review will be permanently deleted.",
      button: "Delete",
      color: "bg-red-600 hover:bg-red-700",
    },
  };

  const content = messages[action];

  if (!content) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
        className="bg-white shopnest-popup rounded-xl p-6 w-full max-w-md"
      >
        <h2 id="review-modal-title" className="text-xl font-bold">
          {content.title}
        </h2>

        <p className="text-gray-600 mt-3">{content.description}</p>

        <div className="bg-gray-100 rounded-lg p-4 mt-4">
          <p className="font-semibold">{review.reviewerName || "Customer"}</p>

          <p className="text-sm text-gray-600 mt-2">{review.comment}</p>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="border border-gray-300 px-4 py-2 rounded-lg"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className={`${content.color} text-white px-4 py-2 rounded-lg disabled:opacity-50`}
          >
            {isPending ? "Processing..." : content.button}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReviewActionModal;
