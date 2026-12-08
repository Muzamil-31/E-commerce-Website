import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SEO from "../components/common/SEO";

import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { usePlaceOrder } from "../hooks/useOrders";

import CheckoutForm from "../components/checkout/CheckoutForm";
import CheckoutSummary from "../components/checkout/CheckoutSummary";
import OrderSuccess from "../components/checkout/OrderSuccess";

function Checkout() {
  const navigate = useNavigate();

  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();

  const [order, setOrder] = useState(null);

  const { mutateAsync, isPending } = usePlaceOrder();

  const handlePlaceOrder = async (values) => {
    if (!cart.length || isPending) return;

    try {
      const placedOrder = await mutateAsync({
        customer: values,
        cart,
      });

      // UPI payment
      if (values.paymentMethod === "UPI") {
        navigate(`/payment/${placedOrder.id}`, {
          replace: true,
        });

        return;
      }

      // Other payment methods
      setOrder(placedOrder);

      clearCart();
    } catch (error) {
      console.error("Checkout error:", error);
    }
  };

  // Order confirmation
  if (order) {
    return <OrderSuccess order={order} />;
  }

  // Empty cart
  if (!cart.length) {
    return (
      <section
        className="min-h-[50vh]
        flex flex-col items-center justify-center"
      >
        <SEO title="Checkout" noIndex />

        <h1 className="text-2xl font-bold">Your cart is empty</h1>

        <p className="text-gray-500 mt-2">
          Add products before proceeding to checkout.
        </p>

        <Link
          to="/products"
          className="bg-black text-white px-6 py-3
          rounded-lg mt-6"
        >
          Continue Shopping
        </Link>
      </section>
    );
  }

  return (
    <section
      className="max-w-7xl mx-auto
      px-4 md:px-6 py-10"
    >
      <SEO title="Checkout" noIndex />

      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div
        className="grid grid-cols-1
        lg:grid-cols-3 gap-8"
      >
        <div className="lg:col-span-2">
          <CheckoutForm
            user={user}
            onSubmit={handlePlaceOrder}
            isPending={isPending}
          />
        </div>

        <div>
          <CheckoutSummary cart={cart} cartTotal={cartTotal} />
        </div>
      </div>
    </section>
  );
}

export default Checkout;
