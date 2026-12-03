import * as Yup from "yup";

export const categoryValidation = Yup.object({
  name: Yup.string()
    .trim()
    .min(2, "Minimum 2 characters required")
    .max(50, "Maximum 50 characters allowed")
    .matches(/[a-zA-Z0-9]/, "Enter a valid category name")
    .required("Category name is required"),

  image: Yup.string().url("Enter a valid image URL").notRequired(),
});
