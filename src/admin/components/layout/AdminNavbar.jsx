import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { logoutUser } from "../../../services/authService";
import toast from "react-hot-toast";

function AdminNavbar({ onMenuClick }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutUser();

      toast.success("Logged out successfully");

      navigate("/login", { replace: true });
    } catch {
      toast.error("Failed to logout");
    }
  };

  return (
    <header
      className="sticky top-0 z-30 bg-white border-b
      border-gray-200 px-4 md:px-6 py-4
      flex items-center justify-between"
    >
      <div className="flex items-center gap-4">
        {/* Mobile Menu */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open admin menu"
          className="lg:hidden text-2xl cursor-pointer"
        >
          ☰
        </button>

        <h2 className="text-lg font-semibold">Admin Panel</h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Admin Profile */}
        {user?.photoURL ? (
          <img
            src={user.photoURL}
            alt="Admin profile"
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-full object-cover"
          />
        ) : (
          <div
            className="w-10 h-10 rounded-full bg-black
          text-white flex items-center justify-center"
          >
            {user?.displayName?.[0]?.toUpperCase() || "A"}
          </div>
        )}

        <div className="hidden sm:block">
          <p className="text-sm font-semibold">
            {user?.displayName || "Admin"}
          </p>

          <p className="text-xs text-gray-500">Administrator</p>
        </div>

        <button
          onClick={handleLogout}
          className="bg-black text-white px-4 py-2
          rounded-lg text-sm cursor-pointer"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default AdminNavbar;
