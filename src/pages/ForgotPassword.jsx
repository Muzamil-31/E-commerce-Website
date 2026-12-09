import { useState } from "react";
import { Formik, Form } from "formik";
import { Link } from "react-router-dom";
import * as Yup from "yup";
import SEO from "../components/common/SEO";
import { resetPassword } from "../services/authService";
import FormInput from "../components/common/FormInput";
import { getAuthErrorMessage } from "../validation/authValidation";

function ForgotPassword() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const validationSchema = Yup.object({
    email: Yup.string()
      .email("Invalid email address")
      .required("Email is required"),
  });

  async function handleReset(values) {
    setMessage("");
    setError("");

    try {
      await resetPassword(values.email);

      setMessage("If an account exists, a password reset link will be sent.");
    } catch (err) {
      if (err.code === "auth/user-not-found") {
        setMessage("If an account exists, a password reset link will be sent.");
      } else {
        setError(getAuthErrorMessage(err, "reset"));
      }
    }
  }

  return (
    <section className="max-w-md mx-auto px-6 py-16">
      <SEO title="Forgot Password" noIndex />
      <h1 className="text-3xl font-bold text-center">Forgot Password</h1>

      <p className="text-gray-500 text-center mt-3 mb-8">
        Enter your email to reset your password.
      </p>

      {message && (
        <p className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">
          {message}
        </p>
      )}

      {error && (
        <p className="bg-red-100 text-red-600 p-3 rounded-lg mb-4">{error}</p>
      )}

      <Formik
        initialValues={{ email: "" }}
        validationSchema={validationSchema}
        onSubmit={handleReset}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-5">
            <FormInput
              label="Email Address"
              name="email"
              type="email"
              placeholder="Enter your email"
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-black text-white py-3 rounded-lg disabled:opacity-50"
            >
              {isSubmitting ? "Sending..." : "Send Reset Link"}
            </button>
          </Form>
        )}
      </Formik>

      <Link to="/login" className="block text-center mt-6 hover:underline">
        Back to Login
      </Link>
    </section>
  );
}

export default ForgotPassword;
