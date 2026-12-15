function DeleteModal({ product, onClose, onConfirm, isDeleting }) {
  if (!product) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50
      z-[100] flex items-center justify-center p-4"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        className="bg-white shopnest-popup rounded-xl p-6
        w-full max-w-md shadow-xl"
      >
        <h2 id="delete-title" className="text-xl font-bold">
          Delete Product
        </h2>

        <p className="text-gray-600 mt-4">
          Are you sure you want to delete
          <strong> {product.title}</strong>?
        </p>

        <p className="text-sm text-red-500 mt-2">
          This action cannot be undone.
        </p>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="border border-gray-300
            px-5 py-2 rounded-lg cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="bg-red-600 text-white
            px-5 py-2 rounded-lg cursor-pointer
            disabled:opacity-50"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteModal;
