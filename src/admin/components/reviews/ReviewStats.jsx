function ReviewStats({ reviews = [] }) {
  const stats = [
    {
      label: "Total Reviews",
      value: reviews.length,
      color: "text-gray-900",
    },
    {
      label: "Pending",
      value: reviews.filter((review) => review.status === "Pending").length,
      color: "text-yellow-600 shopnest-rating",
    },
    {
      label: "Approved",
      value: reviews.filter((review) => review.status === "Approved").length,
      color: "text-green-600",
    },
    {
      label: "Rejected",
      value: reviews.filter((review) => review.status === "Rejected").length,
      color: "text-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-white border border-gray-200 rounded-xl p-5"
        >
          <p className="text-sm text-gray-500">{stat.label}</p>

          <h3 className={`text-3xl font-bold mt-2 ${stat.color}`}>
            {stat.value}
          </h3>
        </div>
      ))}
    </div>
  );
}

export default ReviewStats;
