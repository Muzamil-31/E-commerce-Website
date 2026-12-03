function StatCard({ title, value, description }) {
  return (
    <div
      className="bg-white border border-gray-200
      rounded-xl p-6 hover:shadow-md transition-shadow"
    >
      <p className="text-sm font-medium text-gray-500">{title}</p>

      <h2 className="text-3xl font-bold mt-3">{value}</h2>

      <p className="text-xs text-gray-400 mt-2">{description}</p>
    </div>
  );
}

export default StatCard;
