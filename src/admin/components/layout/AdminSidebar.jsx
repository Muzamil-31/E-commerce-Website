import { NavLink, Link } from "react-router-dom";
import {
  FiGrid,
  FiPackage,
  FiLayers,
  FiShoppingBag,
  FiUsers,
  FiArchive,
  FiMessageSquare,
  FiShoppingCart,
  FiX,
  FiCreditCard,
} from "react-icons/fi";

const navLinks = [
  {
    name: "Dashboard",
    path: "/admin",
    icon: FiGrid,
  },
  {
    name: "Products",
    path: "/admin/products",
    icon: FiPackage,
  },
  {
    name: "Categories",
    path: "/admin/categories",
    icon: FiLayers,
  },
  {
    name: "Orders",
    path: "/admin/orders",
    icon: FiShoppingBag,
  },
  {
    name: "Payments",
    path: "/admin/payments",
    icon: FiCreditCard,
  },
  {
    name: "Customers",
    path: "/admin/customers",
    icon: FiUsers,
  },
  {
    name: "Inventory",
    path: "/admin/inventory",
    icon: FiArchive,
  },
  {
    name: "Reviews",
    path: "/admin/reviews",
    icon: FiMessageSquare,
  },
];

function AdminSidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen w-64 bg-black shopnest-nav
          text-white z-50 flex flex-col transition-transform
          duration-300
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0`}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <div>
            <h1 className="text-2xl font-bold">ShopNest</h1>

            <p className="text-sm text-gray-400 mt-1">Admin Dashboard</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden"
          >
            <FiX size={24} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {navLinks.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/admin"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg
                transition-colors ${
                  isActive
                    ? "bg-white text-black shopnest-active font-semibold"
                    : "text-gray-300 hover:bg-gray-800 hover:text-white"
                }`
              }
            >
              <Icon size={20} />

              <span>{name}</span>
            </NavLink>
          ))}
        </nav>

        {/* View Store */}
        <div className="p-4 border-t border-gray-800">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-800"
          >
            <FiShoppingCart aria-hidden="true" size={20} />

            <span>View Store</span>
          </Link>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
