import * as Yup from "yup";
import { getPasswordRequirements } from "../utils/calculatePasswordStrength";

export const registerValidation = Yup.object({
  fullName: Yup.string()
    .trim()
    .min(2, "Enter a valid name")
    .required("Full name is required"),

  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),

  password: Yup.string()
    .test(
      "firebase-password-policy",
      "Password must meet all requirements below",
      (password = "") => {
        const requirements = getPasswordRequirements(password);
        return Object.values(requirements).every(Boolean);
      },
    )
    .required("Password is required"),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match")
    .required("Confirm password is required"),
});
