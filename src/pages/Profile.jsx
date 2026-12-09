import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { logoutUser, resendEmailVerification } from "../services/authService";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import SEO from "../components/common/SEO";
function Profile() {
  const { user, role, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [verificationMessage, setVerificationMessage] = useState("");
  const [verificationLoading, setVerificationLoading] = useState(false);

  async function handleLogout() {
    try {
      await logoutUser();

      toast.success("Logged out successfully!");

      navigate("/login", { replace: true });
    } catch {
      setError("Unable to logout. Try again.");
    }
  }

  async function handleResendVerification() {
    setVerificationMessage("");
    setError("");
    setVerificationLoading(true);

    try {
      await resendEmailVerification();
      setVerificationMessage("Verification email sent. Check your inbox.");
    } catch {
      setError("Unable to send verification email. Please try again.");
    } finally {
      setVerificationLoading(false);
    }
  }

  if (!user) return null;

  return (
    <section className="max-w-xl mx-auto px-6 py-16">
      <SEO title="Admin Dashboard" noIndex />
      <h1 className="text-3xl font-bold mb-8">My Profile</h1>

      <div className="border border-gray-200 rounded-xl p-6 space-y-5">
        {/* Profile Picture */}
        {isAdmin && (
          <Link
            to="/admin"
            className="inline-block bg-black text-white px-6 py-3 rounded-lg"
          >
            Admin Dashboard
          </Link>
        )}
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt="Profile"
            referrerPolicy="no-referrer"
            className="w-20 h-20 rounded-full object-cover"
          />
        ) : (
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-3xl font-bold">
            {(user.displayName || user.email || "U")[0].toUpperCase()}
          </div>
        )}

        {/* Full Name */}
        <div>
          <p className="text-sm text-gray-500">Full Name</p>

          <h2 className="text-xl font-semibold">
            {user.displayName || "ShopNest User"}
          </h2>
        </div>

        {/* Email Address */}
        <div>
          <p className="text-sm text-gray-500">Email Address</p>

          <p className="font-medium">{user.email}</p>
        </div>

        {/* Email Verification */}
        <div>
          <p className="text-sm text-gray-500">Email Status</p>

          <p
            className={`font-medium ${
              user.emailVerified ? "text-green-600" : "text-orange-500"
            }`}
          >
            {user.emailVerified ? "Verified" : "Not Verified"}
          </p>
          {!user.emailVerified && user.providerData?.every(
            (provider) => provider.providerId !== "google.com",
          ) && (
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={verificationLoading}
              className="mt-3 text-sm font-medium underline disabled:opacity-50"
            >
              {verificationLoading ? "Sending..." : "Resend verification email"}
            </button>
          )}
          {verificationMessage && (
            <p className="mt-2 text-sm text-green-700">
              {verificationMessage}
            </p>
          )}
        </div>
        <Link
          to="/orders"
          className="block w-full text-center
  border border-gray-300 px-6 py-3
  rounded-lg hover:bg-gray-100"
        >
          My Orders
        </Link>
        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          onClick={handleLogout}
          className="w-full bg-black text-white py-3 rounded-lg cursor-pointer hover:bg-gray-800"
        >
          Logout
        </button>
      </div>
      <p className="text-gray-600">Account Role: {role}</p>
    </section>
  );
}

export default Profile;
