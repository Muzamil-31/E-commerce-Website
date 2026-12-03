import { NavLink, Link } from "react-router-dom";

const adminLinks = [
  { name: "Dashboard", path: "/admin" },
  { name: "Products", path: "/admin/products" },
  { name: "Categories", path: "/admin/categories" },
  { name: "Orders", path: "/admin/orders" },
  { name: "Customers", path: "/admin/customers" },
  { name: "Inventory", path: "/admin/inventory" },
];

function AdminSidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen w-64 bg-neutral-900
        text-white z-50 flex flex-col transition-transform
        duration-300 lg:translate-x-0
        ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-neutral-700">
          <h1 className="text-2xl font-bold">ShopNest</h1>

          <p className="text-xs text-gray-400 mt-1">ADMIN PANEL</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {adminLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/admin"}
              onClick={onClose}
              className={({ isActive }) =>
                `block px-4 py-3 rounded-lg transition-colors
                ${
                  isActive
                    ? "bg-white text-black font-semibold"
                    : "text-gray-300 hover:bg-neutral-800"
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </nav>

        {/* Customer Website */}
        <div className="p-4 border-t border-neutral-700">
          <Link
            to="/"
            className="block px-4 py-3 text-gray-300
            hover:bg-neutral-800 rounded-lg"
          >
            ← View Store
          </Link>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
