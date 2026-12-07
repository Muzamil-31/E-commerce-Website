import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer id="contact" className="bg-neutral-950 text-white">
      <div className="max-w-7xl mx-auto px-5 py-12">

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">

          {/* Brand */}
          <div>
            <h2 className="text-2xl font-bold mb-4">
              ShopNest.
            </h2>

            <p className="text-gray-400 text-sm leading-relaxed">
              Discover quality products and enjoy a simple,
              convenient online shopping experience.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">
              Quick Links
            </h3>

            <div className="flex flex-col gap-3 text-sm text-gray-400">
              <Link to="/" className="hover:text-white">
                Home
              </Link>

              <Link to="/products" className="hover:text-white">
                Products
              </Link>

              <Link to="/cart" className="hover:text-white">
                Cart
              </Link>

              <Link to="/wishlist" className="hover:text-white">
                Wishlist
              </Link>
            </div>
          </div>

          {/* Account */}
          <div>
            <h3 className="font-semibold mb-4">
              My Account
            </h3>

            <div className="flex flex-col gap-3 text-sm text-gray-400">
              <Link to="/login" className="hover:text-white">
                Login
              </Link>

              <Link to="/register" className="hover:text-white">
                Register
              </Link>

              <Link to="/profile" className="hover:text-white">
                Profile
              </Link>
            </div>
          </div>

          {/* Shopping */}
          <div>
            <h3 className="font-semibold mb-4">
              Shopping
            </h3>

            <p className="text-sm text-gray-400 leading-relaxed">
              Explore our latest products and find your
              everyday essentials.
            </p>

            <Link
              to="/products"
              className="inline-block mt-4 text-sm hover:underline"
            >
              Explore Products
            </Link>
          </div>

        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 mt-10 pt-6 text-center text-sm text-gray-400">
          © {new Date().getFullYear()} ShopNest. All rights reserved.
        </div>

      </div>
    </footer>
  );
}

export default Footer;