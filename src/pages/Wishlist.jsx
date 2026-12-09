import { Link } from "react-router-dom";
import { useWishlist } from "../hooks/useWishlist";
import WishlistItem from "../components/wishlist/WishlistItem";
import SEO from "../components/common/SEO";
import { FiHeart } from "react-icons/fi";
function Wishlist() {
  const { wishlist, wishlistCount } = useWishlist();

  if (wishlist.length === 0) {
    return (
      <section className="text-center py-24 px-6">
        <SEO title="Wishlist" noIndex />
        <FiHeart
          aria-hidden="true"
          className="mx-auto text-6xl text-gray-400"
        />

        <h1 className="text-3xl font-bold mt-5">Your Wishlist is Empty</h1>

        <p className="text-gray-500 mt-4">Save your favourite products here.</p>

        <Link
          to="/products"
          className="inline-block bg-black text-white px-6 py-3 rounded-lg mt-6"
        >
          Explore Products
        </Link>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">
      <SEO title="Wishlist" noIndex />
      <h1 className="flex items-center gap-3 text-3xl font-bold">
        <FiHeart aria-hidden="true" />
        My Wishlist
      </h1>

      <p className="text-gray-500 mt-2 mb-8">{wishlistCount} saved products</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {wishlist.map((product) => (
          <WishlistItem key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default Wishlist;
