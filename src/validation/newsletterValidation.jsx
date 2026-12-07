import * as Yup from "yup";

export const newsletterValidation = Yup.object({
  email: Yup.string()
    .trim()
    .email("Enter a valid email address")
    .max(254, "Email address is too long")
    .required("Email address is required"),

  consent: Yup.boolean()
    .oneOf([true], "Please agree to receive email updates"),
});