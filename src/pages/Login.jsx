import { useRef, useState } from "react";
import { Formik, Form } from "formik";
import { Link, useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import SEO from "../components/common/SEO";
import { loginUser, loginWithGoogle } from "../services/authService";

import { loginValidation } from "../validation/loginValidation";
import FormInput from "../components/common/FormInput";
import PasswordInput from "../components/auth/PasswordInput";
import { getAuthErrorMessage } from "../validation/authValidation";

function getSafeReturnPath(candidate) {
  if (typeof candidate !== "string" || !candidate.startsWith("/")) {
    return "/";
  }

  try {
    const destination = new URL(candidate, window.location.origin);
    if (destination.origin !== window.location.origin) return "/";

    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return "/";
  }
}

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const returnPath = getSafeReturnPath(location.state?.from);

  const [error, setError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const loginPending = useRef(false);
  const googlePending = useRef(false);

  // Email and Password Login
  async function handleLogin(values) {
    if (loginPending.current) return;
    loginPending.current = true;
    setError("");

    try {
      await loginUser(values.email, values.password);

      toast.success("Login successful!");

      navigate(returnPath, { replace: true });
    } catch (err) {
      setError(getAuthErrorMessage(err, "login"));
    } finally {
      loginPending.current = false;
    }
  }

  // Google Login
  async function handleGoogleLogin() {
    if (googlePending.current) return;
    googlePending.current = true;
    setError("");
    setGoogleLoading(true);

    try {
      await loginWithGoogle();

      toast.success("Google login successful!");

      navigate(returnPath, { replace: true });
    } catch (err) {
      if (err.code !== "auth/popup-closed-by-user") {
        toast.error(getAuthErrorMessage(err, "login"));
      }
    } finally {
      googlePending.current = false;
      setGoogleLoading(false);
    }
  }
  return (
    <section className="max-w-md mx-auto px-6 py-16">
      <SEO title="Admin Dashboard" noIndex />
      <h1 className="text-3xl font-bold text-center">Welcome Back</h1>

      <p className="text-gray-500 text-center mt-2 mb-8">
        Login to your ShopNest account.
      </p>

      {error && (
        <p className="bg-red-100 text-red-600 p-3 rounded-lg mb-4">{error}</p>
      )}

      <Formik
        initialValues={{
          email: "",
          password: "",
        }}
        validationSchema={loginValidation}
        onSubmit={handleLogin}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-5">
            <FormInput
              label="Email Address"
              name="email"
              type="email"
              placeholder="Enter your email"
            />

            <PasswordInput
              label="Password"
              name="password"
              placeholder="Enter your password"
              autoComplete="current-password"
            />

            <div className="text-right">
              <Link to="/forgot-password" className="text-sm hover:underline">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || googleLoading}
              className="w-full bg-black text-white py-3 rounded-lg cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Logging in..." : "Login"}
            </button>

            {/* Divider */}
            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-gray-300"></div>

              <span className="text-sm text-gray-500">OR</span>

              <div className="flex-1 h-px bg-gray-300"></div>
            </div>

            {/* Google Login */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={googleLoading || isSubmitting}
              className="w-full border border-gray-300 rounded-lg py-3 flex items-center justify-center gap-3 hover:bg-gray-100 cursor-pointer disabled:opacity-50"
            >
              <img
                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                alt=""
                className="w-5 h-5"
              />

              {googleLoading ? "Signing in..." : "Continue with Google"}
            </button>
          </Form>
        )}
      </Formik>

      <p className="text-center text-gray-500 mt-6">
        Don't have an account?{" "}
        <Link to="/register" className="font-semibold text-black">
          Register
        </Link>
      </p>
    </section>
  );
}

export default Login;
