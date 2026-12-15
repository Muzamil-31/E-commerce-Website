import { Formik, Form } from "formik";

import FormInput from "../../../components/common/FormInput";
import { stockValidation } from "../../../validation/stockValidation";

function StockModal({ product, onClose, onSubmit, isPending }) {
  if (!product) return null;

  const handleSubmit = async (values) => {
    try {
      await onSubmit({
        id: product.id,
        stock: Number(values.stock),
      });
    } catch {
      // Error handled by mutation hook
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50
      z-[100] flex items-center justify-center p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="stock-title"
        className="bg-white shopnest-popup rounded-xl p-6 w-full max-w-md"
      >
        <h2 id="stock-title" className="text-xl font-bold">
          Update Stock
        </h2>

        <div className="flex items-center gap-4 my-6">
          <img
            src={product.thumbnail}
            alt={product.title}
            className="w-20 h-20 object-contain
            bg-gray-100 rounded-lg"
          />

          <div>
            <h3 className="font-semibold">{product.title}</h3>

            <p className="text-sm text-gray-500">
              Current Stock: {product.stock}
            </p>
          </div>
        </div>

        <Formik
          initialValues={{ stock: product.stock }}
          validationSchema={stockValidation}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-5">
              <FormInput
                label="New Stock Quantity"
                name="stock"
                type="number"
                placeholder="Enter stock quantity"
              />

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isPending || isSubmitting}
                  className="border border-gray-300
                  px-5 py-2 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isPending || isSubmitting}
                  className="bg-black text-white px-5 py-2
                  rounded-lg cursor-pointer disabled:opacity-50"
                >
                  {isPending || isSubmitting ? "Updating..." : "Update Stock"}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}

export default StockModal;
