import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

import { useCart } from "../../hooks/useCart";
import { useWishlist } from "../../hooks/useWishlist";
import { useAuth } from "../../hooks/useAuth";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, loading } = useAuth();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: `Wishlist (${wishlistCount})`, path: "/wishlist" },
    { name: `Cart (${cartCount})`, path: "/cart" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <nav className="max-w-7xl mx-auto px-5 py-4 flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold tracking-tight">
          ShopNest<span className="text-gray-400">.</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                isActive
                  ? "font-semibold text-black"
                  : "text-gray-500 hover:text-black"
              }
            >
              {link.name}
            </NavLink>
          ))}
        </div>

        {!loading && (
          <Link
            to={user ? "/profile" : "/login"}
            className="hidden md:flex items-center gap-3"
          >
            {user ? (
              <>
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt="Profile"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center">
                    {(user.displayName || user.email || "U")[0].toUpperCase()}
                  </div>
                )}

                <div>
                  <p className="text-sm font-semibold">
                    {user.displayName || "My Account"}
                  </p>

                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
              </>
            ) : (
              <span className="bg-black text-white px-6 py-2 rounded-lg">
                Login
              </span>
            )}
          </Link>
        )}

        <button
          className="md:hidden font-semibold cursor-pointer"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
        >
          {isOpen ? "Close" : "Menu"}
        </button>
      </nav>

      {isOpen && (
        <div className="md:hidden border-t border-gray-200 px-5 py-4 flex flex-col gap-4">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className="text-gray-700"
            >
              {link.name}
            </NavLink>
          ))}

          {!loading && (
            <Link
              to={user ? "/profile" : "/login"}
              onClick={() => setIsOpen(false)}
              className="bg-black text-white text-center py-2 rounded-lg"
            >
              {user ? "My Profile" : "Login"}
            </Link>
          )}
        </div>
      )}
    </header>
  );
}

export default Navbar;
