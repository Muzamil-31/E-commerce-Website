import { useState } from "react";
import { Formik, Form } from "formik";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { registerUser } from "../services/authService";
import { registerValidation } from "../validation/registerValidation";
import FormInput from "../components/common/FormInput";
import SEO from "../components/common/SEO";
import PasswordInput from "../components/auth/PasswordInput";
import PasswordStrength from "../components/auth/PasswordStrength";
import { getAuthErrorMessage } from "../validation/authValidation";
function Register() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  async function handleRegister(values) {
    setError("");

    try {
      await registerUser(values.fullName.trim(), values.email, values.password);

      toast.success("Account created successfully!");

      navigate("/", { replace: true });
    } catch (err) {
      setError(getAuthErrorMessage(err, "register"));
    }
  }

  return (
    <section className="max-w-md mx-auto px-6 py-16">
      <SEO title="Admin Dashboard" noIndex />
      <h1 className="text-3xl font-bold text-center">Create Account</h1>

      <p className="text-gray-500 text-center mt-2 mb-8">
        Start your shopping journey with ShopNest.
      </p>

      {error && (
        <p className="bg-red-100 text-red-600 p-3 rounded-lg mb-4">{error}</p>
      )}

      <Formik
        initialValues={{
          fullName: "",
          email: "",
          password: "",
          confirmPassword: "",
        }}
        validationSchema={registerValidation}
        onSubmit={handleRegister}
      >
        {({ isSubmitting, values }) => (
          <Form className="space-y-5">
            <FormInput
              label="Full Name"
              name="fullName"
              placeholder="Enter your full name"
            />

            <FormInput
              label="Email Address"
              name="email"
              type="email"
              placeholder="Enter your email"
            />

            <PasswordInput
              label="Password"
              name="password"
              placeholder="Create a password"
            />

            <PasswordStrength password={values.password} />

            <PasswordInput
              label="Confirm Password"
              name="confirmPassword"
              placeholder="Confirm your password"
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-black text-white py-3 rounded-lg cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Creating Account..." : "Register"}
            </button>
          </Form>
        )}
      </Formik>

      <p className="text-center text-gray-500 mt-6">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-black">
          Login
        </Link>
      </p>
    </section>
  );
}

export default Register;
