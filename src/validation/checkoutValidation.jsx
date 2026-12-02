import * as Yup from "yup";

export const checkoutValidation = Yup.object({
  fullName: Yup.string()
    .trim()
    .min(2, "Enter a valid name")
    .required("Full name is required"),

  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),

  phone: Yup.string()
    .matches(/^[6-9]\d{9}$/, "Enter a valid mobile number")
    .required("Phone number is required"),

  address: Yup.string().trim().required("Address is required"),

  city: Yup.string().required("City is required"),

  state: Yup.string().required("State is required"),

  pincode: Yup.string()
    .matches(/^[1-9]\d{5}$/, "Enter a valid PIN code")
    .required("PIN code is required"),
});
