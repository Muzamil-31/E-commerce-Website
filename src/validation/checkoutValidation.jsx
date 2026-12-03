import * as Yup from "yup";
import { PAYMENT_METHODS } from "../utils/paymentMethods";

export const checkoutValidation = Yup.object({
  // Shipping validation
  fullName: Yup.string()
    .trim()
    .min(3, "Name must contain at least 3 characters")
    .required("Full name is required"),

  email: Yup.string()
    .email("Enter a valid email")
    .required("Email is required"),

  phone: Yup.string()
    .matches(/^[6-9]\d{9}$/, "Enter a valid mobile number")
    .required("Phone number is required"),

  address: Yup.string()
    .trim()
    .min(5, "Enter a valid address")
    .required("Address is required"),

  city: Yup.string().trim().required("City is required"),

  state: Yup.string().trim().required("State is required"),

  pincode: Yup.string()
    .matches(/^[1-9]\d{5}$/, "Enter a valid PIN code")
    .required("PIN code is required"),

  // Payment method validation
  paymentMethod: Yup.string()
    .oneOf(
      PAYMENT_METHODS.map((method) => method.value),
      "Invalid payment method",
    )
    .required("Select a payment method"),

  // Conditional UPI validation
  upiId: Yup.string().when("paymentMethod", {
    is: "UPI",

    then: (schema) =>
      schema
        .trim()
        .matches(/^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/, "Enter a valid demo UPI ID")
        .required("UPI ID is required"),

    otherwise: (schema) => schema.notRequired(),
  }),

  // Conditional bank transfer validation
  transactionReference: Yup.string().when("paymentMethod", {
    is: "Bank Account Transfer",

    then: (schema) =>
      schema
        .trim()
        .matches(
          /^[a-zA-Z0-9]{6,30}$/,
          "Enter a valid demo transaction reference",
        )
        .required("Transaction reference is required"),

    otherwise: (schema) => schema.notRequired(),
  }),
});
