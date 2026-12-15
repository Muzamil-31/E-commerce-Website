import { formatPrice } from "../../utils/formatPrice";

function PaymentOrderSummary({ order }) {
  const products = order.products || [];
  return (
    <div className="border border-gray-200 rounded-xl bg-white p-6">
      <h2 className="text-xl font-semibold mb-5">Order Summary</h2>

      <div className="divide-y divide-gray-200">
        {products.map((product, index) => (
          <div key={`${product.productId ?? product.id ?? "item"}-${index}`} className="flex items-center gap-4 py-4">
            <img
              src={product.thumbnail}
              alt=""
              width={64}
              height={64}
              className="w-16 h-16 object-contain bg-gray-100 rounded-lg shrink-0"
            />

            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium">{product.title}</h3>

              <p className="text-xs text-gray-500 mt-1">
                Quantity: {product.quantity}
              </p>

              <p className="text-xs text-gray-500 mt-1 shopnest-price">
                {formatPrice(product.price)} each
              </p>
            </div>

            <p className="text-sm font-semibold">
              {formatPrice(product.price * product.quantity)}
            </p>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-200 pt-5 mt-3 space-y-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Payment Method</span>

          <span className="font-medium">{order.paymentMethod}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="font-semibold">Order Total</span>

          <span className="text-2xl font-bold">{formatPrice(order.total)}</span>
        </div>
      </div>
    </div>
  );
}

export default PaymentOrderSummary;
