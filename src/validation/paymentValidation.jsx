import * as Yup from "yup";

export const paymentValidation = Yup.object({
  transactionReference: Yup.string()
    .trim()
    .matches(/^[a-zA-Z0-9]{6,35}$/, "Enter a valid transaction reference")
    .required("Transaction reference is required"),
});
