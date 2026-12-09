import { Link } from "react-router-dom";
import { useCart } from "../hooks/useCart";
import SEO from "../components/common/SEO";
import CartItem from "../components/cart/CartItem";
import CartSummary from "../components/cart/CartSummary";
import { FiShoppingCart } from "react-icons/fi";
function Cart() {
  const { cart, cartCount, clearCart } = useCart();

  if (cart.length === 0) {
    return (
      <section className="text-center py-24 px-6">
        <SEO title="Shopping Cart" noIndex />
        <h1 className="text-3xl font-bold">Your Cart is Empty</h1>

        <p className="text-gray-500 mt-4">
          Start shopping and add your favourite products.
        </p>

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
      <SEO title="Shopping Cart" noIndex />
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold mb-6">
            <FiShoppingCart aria-hidden="true" />
            Shopping Cart
          </h1>

          <p className="text-gray-500 mt-2">{cartCount} items in your cart</p>
        </div>

        <button
          onClick={clearCart}
          className="text-red-500 text-sm hover:underline"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
        </div>

        <div>
          <CartSummary />
        </div>
      </div>
    </section>
  );
}

export default Cart;
