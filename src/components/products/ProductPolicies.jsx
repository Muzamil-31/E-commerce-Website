import { FiTruck, FiShield, FiRefreshCcw } from "react-icons/fi";

function ProductPolicies({ product }) {
  const policies = [
    {
      icon: FiTruck,
      title: "Shipping",
      value: product.shippingInformation,
    },
    {
      icon: FiShield,
      title: "Warranty",
      value: product.warrantyInformation,
    },
    {
      icon: FiRefreshCcw,
      title: "Return Policy",
      value: product.returnPolicy,
    },
  ];

  return (
    <div className="border-t border-gray-200 pt-5 space-y-4">
      {policies.map(({ icon: Icon, title, value }) => (
        <div key={title} className="flex items-start gap-3">
          <Icon className="text-xl mt-1 shrink-0" />

          <div>
            <p className="font-semibold text-sm">{title}</p>

            <p className="text-gray-600 text-sm">
              {value || "Information not available"}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ProductPolicies;
