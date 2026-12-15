import { Formik, Form } from "formik";

import FormInput from "../../../components/common/FormInput";
import { categoryValidation } from "../../../validation/categoryValidation";

function CategoryForm({ category, onSubmit, onClose, isPending }) {
  const initialValues = {
    name: category?.name || "",
    image: category?.image || "",
  };

  const handleSubmit = async (values) => {
    try {
      await onSubmit(values);
    } catch {
      // Error handled by mutation hook
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 z-[100]
      flex items-center justify-center p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-form-title"
        className="bg-white shopnest-popup rounded-xl p-6 w-full max-w-lg"
      >
        <h2 id="category-form-title" className="text-xl font-bold mb-6">
          {category ? "Edit Category" : "Add Category"}
        </h2>

        <Formik
          initialValues={initialValues}
          validationSchema={categoryValidation}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ values, isSubmitting }) => (
            <Form className="space-y-5">
              <FormInput
                label="Category Name"
                name="name"
                placeholder="Enter category name"
              />

              <FormInput
                label="Image URL (Optional)"
                name="image"
                placeholder="https://example.com/image.jpg"
              />

              {values.image && (
                <img
                  src={values.image}
                  alt="Category preview"
                  className="w-28 h-28 object-contain
                  border border-gray-200 rounded-lg"
                />
              )}

              {category && (
                <p className="text-sm text-gray-500">Slug: {category.slug}</p>
              )}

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
                  {isPending || isSubmitting
                    ? "Saving..."
                    : category
                      ? "Update Category"
                      : "Add Category"}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}

export default CategoryForm;
