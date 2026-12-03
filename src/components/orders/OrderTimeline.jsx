const stages = ["Placed", "Confirmed", "Processing", "Shipped", "Delivered"];

function OrderTimeline({ status }) {
  const currentIndex = stages.indexOf(status);

  if (status === "Cancelled") {
    return (
      <div
        className="bg-red-50 border border-red-200
        text-red-600 rounded-xl p-5"
      >
        <h3 className="font-semibold">Order Cancelled</h3>

        <p className="text-sm mt-1">
          This order will not be processed further.
        </p>
      </div>
    );
  }

  return (
    <div
      className="bg-white border border-gray-200
      rounded-xl p-6"
    >
      <h2 className="text-xl font-bold mb-6">Order Progress</h2>

      <div
        className="flex flex-col md:flex-row
        md:justify-between gap-6"
      >
        {stages.map((stage, index) => (
          <div key={stage} className="flex md:flex-col items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full
              flex items-center justify-center font-bold ${
                index <= currentIndex
                  ? "bg-black text-white"
                  : "bg-gray-100 text-gray-400"
              }`}
            >
              {index <= currentIndex ? "✓" : index + 1}
            </div>

            <span
              className={`text-sm ${
                index <= currentIndex
                  ? "font-semibold text-black"
                  : "text-gray-400"
              }`}
            >
              {stage}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default OrderTimeline;
