import * as Yup from "yup";

export const productValidation = Yup.object({
  title: Yup.string()
    .trim()
    .min(3, "Minimum 3 characters required")
    .required("Product title is required"),

  description: Yup.string().trim().required("Description is required"),

  brand: Yup.string().trim().required("Brand is required"),

  category: Yup.string().required("Category is required"),

  price: Yup.number()
    .typeError("Enter a valid price")
    .positive("Price must be greater than zero")
    .required("Price is required"),

  stock: Yup.number()
    .typeError("Enter a valid stock quantity")
    .integer("Stock must be a whole number")
    .min(0, "Stock cannot be negative")
    .required("Stock is required"),

  discountPercentage: Yup.number()
    .min(0, "Minimum discount is 0")
    .max(100, "Maximum discount is 100")
    .required("Discount is required"),

  thumbnail: Yup.string()
    .url("Enter a valid image URL")
    .required("Thumbnail is required"),

  images: Yup.string().test(
    "image-urls",
    "Enter valid image URLs, one per line",
    (value) => {
      if (!value) return true;

      return value
        .split("\n")
        .map((url) => url.trim())
        .filter(Boolean)
        .every((url) => /^https?:\/\/\S+$/i.test(url));
    },
  ),
  //Add these properties inside your existing Yup validation schema:
  shippingInformation: Yup.string()
    .trim()
    .max(200, "Shipping information is too long")
    .required("Shipping information is required"),

  warrantyInformation: Yup.string()
    .trim()
    .max(200, "Warranty information is too long")
    .required("Warranty information is required"),

  returnPolicy: Yup.string()
    .trim()
    .max(200, "Return policy is too long")
    .required("Return policy is required"),
});
