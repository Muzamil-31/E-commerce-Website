import * as Yup from "yup";

export const reviewValidation = Yup.object({
  rating: Yup.number()
    .integer("Select a valid rating")
    .min(1, "Please select a rating")
    .max(5, "Rating cannot exceed 5")
    .required("Rating is required"),

  comment: Yup.string()
    .trim()
    .min(10, "Review must contain at least 10 characters")
    .max(500, "Review cannot exceed 500 characters")
    .required("Review is required"),
});
