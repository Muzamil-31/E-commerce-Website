function QuantitySelector({ quantity, setQuantity, stock }) {
  return (
    <div className="inline-flex items-center border border-gray-300 rounded-lg">
      <button
        onClick={() => setQuantity(quantity - 1)}
        disabled={quantity <= 1}
        className="px-4 py-2 disabled:opacity-30"
      >
        -
      </button>

      <span className="px-5 font-semibold">{quantity}</span>

      <button
        onClick={() => setQuantity(quantity + 1)}
        disabled={quantity >= stock}
        className="px-4 py-2 disabled:opacity-30"
      >
        +
      </button>
    </div>
  );
}

export default QuantitySelector;
