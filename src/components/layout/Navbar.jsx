import { useTheme } from "../../hooks/useTheme";
import AnimatedThemeToggler from "../../components/common/AnimatedThemeToggler";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  FiPlus,
  FiShoppingBag,
  FiUser,
  FiSearch,
  FiMenu,
  FiX,
  FiHeart,
  FiArrowRight,
} from "react-icons/fi";

import { useCart } from "../../hooks/useCart";
import { useWishlist } from "../../hooks/useWishlist";
import { useAuth } from "../../hooks/useAuth";

function Navbar() {
  const { theme, setTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");

  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const { user } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const wishlistCount = wishlist.length;

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Shop All Products", path: "/products" },
    { name: "Wishlist", path: "/wishlist" },
    { name: "Shopping Bag", path: "/cart" },
    {
      name: "My Account",
      path: user ? "/profile" : "/login",
    },
    {
      name: "My Orders",
      path: user ? "/orders" : "/login",
    },
  ];

  function handleSearch(e) {
    e.preventDefault();

    if (!search.trim()) return;

    navigate(`/products?search=${encodeURIComponent(search.trim())}`);

    setSearchOpen(false);
    setSearch("");
  }

  useEffect(() => {
    function handleEscape(e) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-white shopnest-nav text-black border-b border-gray-100">
      {/* Main Navbar */}
      <nav className="max-w-[1440px] mx-auto h-16 px-1 min-[360px]:px-4 md:px-10 lg:px-16 grid grid-cols-[1fr_auto_1fr] items-center">
        {/* Left Section */}
        <div className="flex items-center">
          <a
            href="/#contact"
            className="hidden md:flex items-center gap-2 text-xs font-medium tracking-wide"
          >
            <FiPlus size={15} aria-hidden="true" />
            Contact Us
          </a>

          {/* Mobile Menu */}
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            onClick={() => {
              setMenuOpen(!menuOpen);
              setSearchOpen(false);
            }}
            className="md:hidden w-11 h-11 flex items-center justify-center"
          >
            <FiMenu size={23} />
          </button>
          <AnimatedThemeToggler theme={theme} onThemeChange={setTheme} />
        </div>

        {/* Center Logo */}
        <Link
          to="/"
          className="luxury-logo text-base min-[360px]:text-xl md:text-3xl whitespace-nowrap"
        >
          SHOPNEST
        </Link>

        {/* Right Section */}
        <div className="flex items-center justify-end gap-1 md:gap-3">
          {/* Wishlist */}
          <Link
            to="/wishlist"
            aria-label={`Wishlist, ${wishlistCount} items`}
            className="hidden lg:flex relative w-10 h-11 items-center justify-center"
          >
            <FiHeart size={19} aria-hidden="true" />

            {wishlistCount > 0 && (
              <span className="absolute top-0 right-0 bg-black text-white text-[10px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Shopping Bag */}
          <Link
            to="/cart"
            aria-label={`Shopping bag, ${cartCount} items`}
            className="relative w-10 h-11 flex items-center justify-center"
          >
            <FiShoppingBag size={20} aria-hidden="true" />

            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-black text-white text-[10px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Account */}
          <Link
            to={user ? "/profile" : "/login"}
            aria-label="My account"
            className="hidden md:flex w-10 h-11 items-center justify-center"
          >
            <FiUser size={20} aria-hidden="true" />
          </Link>

          {/* Search */}
          <button
            type="button"
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            onClick={() => {
              setSearchOpen(!searchOpen);
              setMenuOpen(false);
            }}
            className="w-10 h-11 flex items-center justify-center cursor-pointer"
          >
            {searchOpen ? <FiX size={20} /> : <FiSearch size={20} />}
          </button>

          {/* Desktop Menu */}
          <button
            type="button"
            aria-expanded={menuOpen}
            onClick={() => {
              setMenuOpen(!menuOpen);
              setSearchOpen(false);
            }}
            className="hidden md:flex items-center gap-3 min-h-11 text-xs font-medium tracking-wide cursor-pointer"
          >
            {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}

            {menuOpen ? "CLOSE" : "MENU"}
          </button>
        </div>
      </nav>

      {/* Search Panel */}
      {searchOpen && (
        <div className="absolute top-full left-0 w-full bg-white shopnest-popup shadow-lg border-t border-gray-100 px-6 py-10">
          <form
            onSubmit={handleSearch}
            className="max-w-3xl mx-auto flex items-center focus-within:border-b-2 focus-within:border-black gap-4 border-b border-black pb-3"
          >
            <FiSearch size={24} aria-hidden="true" />

            <input
              autoFocus
              type="search"
              aria-label="Search products"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="What are you looking for?"
              className="navbar-search-input flex-1 min-w-0 bg-transparent text-lg"
            />

            <button
              type="submit"
              aria-label="Submit search"
              className="cursor-pointer w-11 h-11 flex items-center justify-center"
            >
              <FiArrowRight size={24} />
            </button>
          </form>
        </div>
      )}

      {/* Menu Overlay */}
      {menuOpen && (
        <div
          className="fixed inset-x-0 top-16 bottom-0 bg-black/30 z-40"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Navigation Drawer */}
      <aside
        aria-label="Main navigation"
        inert={!menuOpen}
        className={`fixed top-16 right-0 h-[calc(100dvh-4rem)] w-full sm:w-[450px] bg-white shopnest-popup z-50 shadow-xl overflow-y-auto transition-transform duration-300 motion-reduce:transition-none ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="px-8 md:px-12 py-10">
          <p className="text-xs text-gray-600 tracking-widest uppercase mb-8">
            Explore ShopNest
          </p>

          <div className="flex flex-col gap-7">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setMenuOpen(false)}
                aria-current={
                  location.pathname === link.path ? "page" : undefined
                }
                className="group flex items-center justify-between text-xl md:text-2xl font-light hover:text-gray-500 transition-colors"
              >
                {link.name}

                <FiArrowRight
                  size={18}
                  aria-hidden="true"
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Link>
            ))}
          </div>

          <div className="border-t border-gray-200 mt-10 pt-8">
            <a
              href="/#contact"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 text-sm"
            >
              <FiPlus aria-hidden="true" />
              Contact Us
            </a>
          </div>
        </div>
      </aside>
    </header>
  );
}

export default Navbar;
