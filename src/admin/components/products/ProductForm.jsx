import { Formik, Form, Field, ErrorMessage } from "formik";
import { Link } from "react-router-dom";
import ProductPolicyFields from "./ProductPolicyFields";
import { productValidation } from "../../../validation/productValidation";
import { useCategories } from "../../../hooks/useProducts";

import FormInput from "../../../components/common/FormInput";

function ProductForm({
  product,
  onSubmit,
  isPending,
  buttonText = "Save Product",
}) {
  const {
    data: categories = [],
    isPending: categoriesLoading,
    isError: categoriesError,
  } = useCategories();

  const initialValues = {
    title: product?.title || "",
    description: product?.description || "",
    brand: product?.brand || "",
    category: product?.category || "",
    price: product?.price ?? "",
    stock: product?.stock ?? 0,
    discountPercentage: product?.discountPercentage ?? 0,
    thumbnail: product?.thumbnail || "",
    images: product?.images?.join("\n") || "",
    // Additional product information
    shippingInformation: product?.shippingInformation || "",
    warrantyInformation: product?.warrantyInformation || "",
    returnPolicy: product?.returnPolicy || "",
  };

  const handleSubmit = async (values) => {
    const imageUrls = values.images
      .split("\n")
      .map((url) => url.trim())
      .filter(Boolean);

    const productData = {
      ...values,
      title: values.title.trim(),
      brand: values.brand.trim(),
      price: Number(values.price),
      stock: Number(values.stock),
      discountPercentage: Number(values.discountPercentage),

      // Shipping, Warranty and Return Policy
      shippingInformation: values.shippingInformation.trim(),
      warrantyInformation: values.warrantyInformation.trim(),
      returnPolicy: values.returnPolicy.trim(),

      images: [...new Set([values.thumbnail, ...imageUrls])],
    };

    try {
      await onSubmit(productData);
    } catch {
      // Mutation hook displays the error notification
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={productValidation}
      onSubmit={handleSubmit}
      enableReinitialize
    >
      {({ isSubmitting, values }) => (
        <Form
          className="bg-white border border-gray-200
          rounded-xl p-6 space-y-6"
        >
          <h2 className="text-xl font-bold">Product Information</h2>

          <FormInput
            label="Product Title"
            name="title"
            placeholder="Enter product title"
          />

          <FormInput
            label="Brand"
            name="brand"
            placeholder="Enter brand name"
          />

          {/* Description */}
          <div>
            <label className="block font-medium mb-2">Description</label>

            <Field
              as="textarea"
              name="description"
              rows={4}
              placeholder="Enter product description"
              className="w-full border border-gray-300
              rounded-lg px-4 py-3"
            />

            <ErrorMessage
              name="description"
              component="p"
              className="text-red-500 text-sm mt-1"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category */}
            <div>
              <label className="block font-medium mb-2">Category</label>

              <Field
                as="select"
                name="category"
                disabled={categoriesLoading || categoriesError}
                className="w-full border border-gray-300
                rounded-lg px-4 py-3"
              >
                <option value="">
                  {categoriesLoading
                    ? "Loading categories..."
                    : "Select category"}
                </option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Field>

              <ErrorMessage
                name="category"
                component="p"
                className="text-red-500 text-sm mt-1"
              />

              {categoriesError && (
                <p className="text-red-500 text-sm mt-1">
                  Failed to load categories.
                </p>
              )}
            </div>

            <FormInput
              label="Price (₹)"
              name="price"
              type="number"
              placeholder="Enter price"
            />

            <FormInput label="Stock Quantity" name="stock" type="number" />

            <FormInput
              label="Discount (%)"
              name="discountPercentage"
              type="number"
            />
          </div>

          <hr className="border-gray-200" />

          <h2 className="text-xl font-bold">Product Images</h2>

          <FormInput
            label="Thumbnail URL"
            name="thumbnail"
            placeholder="https://example.com/image.jpg"
          />

          {/* Image Preview */}
          {values.thumbnail && (
            <img
              src={values.thumbnail}
              alt="Product preview"
              className="w-32 h-32 object-contain dark:bg-(--shopnest-image)
              rounded-lg border border-gray-200"
            />
          )}

          <div>
            <label className="block font-medium mb-2">
              Additional Image URLs
            </label>

            <Field
              as="textarea"
              name="images"
              rows={4}
              placeholder="Enter one image URL per line"
              className="w-full border border-gray-300
              rounded-lg px-4 py-3"
            />

            <ErrorMessage
              name="images"
              component="p"
              className="text-red-500 text-sm mt-1"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-4">
            <Link
              to="/admin/products"
              className="border border-gray-300
              px-6 py-3 rounded-lg"
            >
              Cancel
            </Link>
            <ProductPolicyFields />
            <button
              type="submit"
              disabled={
                isPending ||
                isSubmitting ||
                categoriesLoading ||
                categoriesError
              }
              className="bg-black text-white px-6 py-3
              rounded-lg cursor-pointer disabled:opacity-50"
            >
              {isPending || isSubmitting ? "Saving..." : buttonText}
            </button>
          </div>
        </Form>
      )}
    </Formik>
  );
}

export default ProductForm;
