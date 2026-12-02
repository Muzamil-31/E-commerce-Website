import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../hooks/useCart";
import toast from "react-hot-toast";
import CheckoutForm from "../components/CheckoutForm";
import CheckoutSummary from "../components/CheckoutSummary";
import OrderSuccess from "../components/OrderSuccess";

function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const [order, setOrder] = useState(null);

  async function handlePlaceOrder(values) {
    if (cart.length === 0) return;

    const newOrder = {
      id: `ORD-${Date.now()}`,
      customer: values,
      products: [...cart],
      total: cartTotal,
      paymentMethod: "Cash on Delivery",
      status: "Placed",
      createdAt: new Date().toISOString(),
    };

    setOrder(newOrder);
    clearCart();

    toast.success("Demo order placed successfully!");
  }

  if (order) {
    return <OrderSuccess order={order} />;
  }

  if (cart.length === 0) {
    return (
      <section className="text-center py-24 px-6">
        <h1 className="text-3xl font-bold">Your Cart is Empty</h1>

        <p className="text-gray-500 mt-3">
          Add products before proceeding to checkout.
        </p>

        <Link
          to="/products"
          className="inline-block bg-black text-white px-6 py-3 rounded-lg mt-6"
        >
          Continue Shopping
        </Link>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <CheckoutForm onPlaceOrder={handlePlaceOrder} />
        </div>

        <CheckoutSummary />
      </div>
    </section>
  );
}

export default Checkout;
