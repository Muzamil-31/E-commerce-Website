import { Link } from "react-router-dom";
import { useCart } from "../../hooks/useCart";
import { formatPrice } from "../../utils/formatPrice";
import QuantitySelector from "./QuantitySelector";
import toast from "react-hot-toast";
import { FiTrash2 } from "react-icons/fi";
function CartItem({ item }) {
  const { removeFromCart, updateQuantity } = useCart();
  function handleRemove() {
    removeFromCart(item.id);
    toast.success("Product removed from cart");
  }
  return (
    <div className="flex flex-col sm:flex-row gap-5 border border-gray-200 rounded-xl p-5">
      <Link to={`/products/${item.id}`}>
        <img
          src={item.thumbnail}
          alt={item.title}
          className="w-32 h-32 object-contain bg-neutral-100 rounded-lg"
        />
      </Link>

      <div className="flex-1">
        <Link
          to={`/products/${item.id}`}
          className="font-semibold text-lg hover:underline"
        >
          {item.title}
        </Link>

        <p className="text-gray-500 text-sm mt-1">{item.category}</p>

        <p className="font-semibold mt-2 shopnest-price">{formatPrice(item.price)}</p>

        <div className="mt-4">
          <QuantitySelector
            quantity={item.quantity}
            stock={item.stock}
            setQuantity={(quantity) => updateQuantity(item.id, quantity)}
          />
        </div>
      </div>

      <div className="flex flex-col justify-between items-start sm:items-end">
        <p className="font-bold text-lg">
          {formatPrice(item.price * item.quantity)}
        </p>

        <button
          onClick={handleRemove}
          className="inline-flex items-center gap-2 text-red-500 text-sm hover:underline mt-4 cursor-pointer"
        >
          <FiTrash2 aria-hidden="true" />
          Remove
        </button>
      </div>
    </div>
  );
}

export default CartItem;
