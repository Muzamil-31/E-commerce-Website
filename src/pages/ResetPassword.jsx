import { useEffect, useState } from "react";
import { Formik, Form } from "formik";
import { Link, useSearchParams } from "react-router-dom";
import * as Yup from "yup";
import toast from "react-hot-toast";
import SEO from "../components/common/SEO";
import PasswordInput from "../components/auth/PasswordInput";
import PasswordStrength from "../components/auth/PasswordStrength";
import { getPasswordRequirements } from "../utils/calculatePasswordStrength";
import {
  confirmResetPassword,
  verifyResetCode,
} from "../services/authService";
import { getAuthErrorMessage } from "../validation/authValidation";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get("oobCode");
  const [email, setEmail] = useState("");
  const [error, setError] = useState(
    oobCode ? "" : "This reset link is invalid or missing.",
  );
  const [success, setSuccess] = useState(false);
  const [verifying, setVerifying] = useState(Boolean(oobCode));

  useEffect(() => {
    if (!oobCode) return;

    verifyResetCode(oobCode)
      .then(setEmail)
      .catch((err) => setError(getAuthErrorMessage(err, "reset")))
      .finally(() => setVerifying(false));
  }, [oobCode]);

  const validationSchema = Yup.object({
    password: Yup.string()
      .test(
        "password-requirements",
        "Password must meet all requirements below",
        (password = "") =>
          Object.values(getPasswordRequirements(password)).every(Boolean),
      )
      .required("Password is required"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password")], "Passwords do not match")
      .required("Confirm password is required"),
  });

  async function handleReset(values) {
    setError("");

    try {
      await confirmResetPassword(oobCode, values.password);
      setSuccess(true);
      toast.success("Password reset successfully.");
    } catch (err) {
      setError(getAuthErrorMessage(err, "reset"));
    }
  }

  return (
    <section className="max-w-md mx-auto px-6 py-16">
      <SEO title="Reset Password" noIndex />
      <h1 className="text-3xl font-bold text-center">Reset Password</h1>

      {verifying ? (
        <p className="text-center text-gray-500 mt-8">Verifying reset link...</p>
      ) : success ? (
        <div className="mt-8">
          <p className="bg-green-100 text-green-700 p-3 rounded-lg">
            Your password has been reset.
          </p>
          <Link
            to="/login"
            className="block w-full text-center bg-black text-white py-3 rounded-lg mt-5"
          >
            Continue to Login
          </Link>
        </div>
      ) : (
        <>
          {email && (
            <p className="text-gray-500 text-center mt-3 mb-6">
              Reset password for {email}
            </p>
          )}
          {error && (
            <p className="bg-red-100 text-red-600 p-3 rounded-lg mb-4">
              {error}
            </p>
          )}

          {!error && (
            <Formik
              initialValues={{ password: "", confirmPassword: "" }}
              validationSchema={validationSchema}
              onSubmit={handleReset}
            >
              {({ isSubmitting, values }) => (
                <Form className="space-y-5">
                  <PasswordInput
                    label="New Password"
                    name="password"
                    placeholder="Enter a new password"
                  />
                  <PasswordStrength password={values.password} />
                  <PasswordInput
                    label="Confirm New Password"
                    name="confirmPassword"
                    placeholder="Confirm your new password"
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-black text-white py-3 rounded-lg disabled:opacity-50"
                  >
                    {isSubmitting ? "Resetting..." : "Reset Password"}
                  </button>
                </Form>
              )}
            </Formik>
          )}
        </>
      )}
    </section>
  );
}

export default ResetPassword;
