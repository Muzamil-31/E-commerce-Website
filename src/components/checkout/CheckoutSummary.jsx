import { useCart } from "../../hooks/useCart";
import { formatPrice } from "../../utils/formatPrice";

function CheckoutSummary() {
  const { cart, cartTotal } = useCart();

  return (
    <div className="border border-gray-200 rounded-xl p-6 h-fit">
      <h2 className="text-xl font-bold mb-6">Order Summary</h2>

      <div className="space-y-5">
        {cart.map((item) => (
          <div key={item.id} className="flex items-center gap-4">
            <img
              src={item.thumbnail}
              alt={item.title}
              className="w-16 h-16 object-contain bg-gray-100 rounded-lg"
            />

            <div className="flex-1">
              <h3 className="text-sm font-semibold">{item.title}</h3>

              <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
            </div>

            <p className="font-semibold text-sm">
              {formatPrice(item.price * item.quantity)}
            </p>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-200 mt-6 pt-5 space-y-4">
        <div className="flex justify-between">
          <span className="text-gray-500">Subtotal</span>
          <span>{formatPrice(cartTotal)}</span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-500">Shipping</span>
          <span className="text-green-600">Free</span>
        </div>

        <div className="border-t border-gray-200 pt-4 flex justify-between text-lg font-bold">
          <span>Total</span>
          <span>{formatPrice(cartTotal)}</span>
        </div>
      </div>
    </div>
  );
}

export default CheckoutSummary;
