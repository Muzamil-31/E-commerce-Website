import * as Yup from "yup";

export const stockValidation = Yup.object({
  stock: Yup.number()
    .typeError("Enter a valid quantity")
    .integer("Stock must be a whole number")
    .min(0, "Stock cannot be negative")
    .required("Stock quantity is required"),
});
