import * as Yup from "yup";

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
    .oneOf(["Cash on Delivery", "UPI", "Bank Account Transfer"])
    .required("Select a payment method"),
});
