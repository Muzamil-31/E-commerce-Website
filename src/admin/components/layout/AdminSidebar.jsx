import { useEffect, useRef } from "react";
import { NavLink, Link } from "react-router-dom";
import {
  FiChevronLeft,
  FiChevronRight,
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

function AdminSidebar({ isOpen, onClose, collapsed, onToggle }) {
  const closeButton = useRef(null);
  const labelClass = `whitespace-nowrap transition-opacity duration-200 motion-reduce:transition-none ${
    collapsed ? "lg:opacity-0" : ""
  }`;

  useEffect(() => {
    if (isOpen) closeButton.current?.focus({ preventScroll: true });
  }, [isOpen]);

  return (
    <>
      <div
        aria-hidden="true"
        className={`fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-300 motion-reduce:transition-none ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
      />

      <aside
        aria-label="Admin sidebar"
        className={`fixed top-0 left-0 h-dvh w-64 max-w-full bg-black shopnest-nav
          text-white z-50 flex flex-col overflow-hidden
          lg:transition-[width] duration-300 ease-in-out
          motion-reduce:duration-0 lg:visible lg:translate-x-0
          ${collapsed ? "lg:w-21" : "lg:w-64"}
          ${isOpen ? "visible translate-x-0 transition-[translate]" : "invisible -translate-x-full transition-[translate,visibility]"}`}
      >
        {/* Sidebar header */}
        <div className="relative flex items-center justify-between p-6 border-b border-gray-800">
          <div className={`overflow-hidden lg:mr-11 ${labelClass}`}>
            <h1 className="text-2xl font-bold">ShopNest</h1>

            <p className="text-sm text-gray-400 mt-1">Admin Dashboard</p>
          </div>

          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden"
          >
            <FiX size={24} />
          </button>
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            aria-controls="admin-navigation"
            className="absolute right-5 hidden lg:grid size-11 place-items-center rounded-lg hover:bg-gray-800 cursor-pointer"
          >
            {collapsed ? <FiChevronRight size={22} /> : <FiChevronLeft size={22} />}
          </button>
        </div>

        {/* Navigation */}
        <nav id="admin-navigation" aria-label="Admin" className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-2">
          {navLinks.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              title={collapsed ? name : undefined}
              end={path === "/admin"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg overflow-hidden
                transition-colors motion-reduce:transition-none ${
                  isActive
                    ? "bg-white text-black shopnest-active font-semibold"
                    : "text-gray-300 hover:bg-gray-800 hover:text-white"
                }`
              }
            >
              <Icon size={20} className="shrink-0" aria-hidden="true" />

              <span className={labelClass}>{name}</span>
            </NavLink>
          ))}
        </nav>

        {/* View Store */}
        <div className="p-4 border-t border-gray-800">
          <Link
            to="/"
            title={collapsed ? "View Store" : undefined}
            onClick={onClose}
            className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-800 overflow-hidden"
          >
            <FiShoppingCart aria-hidden="true" size={20} className="shrink-0" />

            <span className={labelClass}>View Store</span>
          </Link>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
