import { FiTruck, FiShield, FiRefreshCcw, FiHeadphones } from "react-icons/fi";

const benefits = [
  {
    id: 1,
    icon: FiTruck,
    title: "Free Shipping",
    description: "On eligible orders",
  },
  {
    id: 2,
    icon: FiShield,
    title: "Secure Shopping",
    description: "Shop with confidence",
  },
  {
    id: 3,
    icon: FiRefreshCcw,
    title: "Easy Returns",
    description: "Hassle-free return policy",
  },
  {
    id: 4,
    icon: FiHeadphones,
    title: "Customer Support",
    description: "We're here to help",
  },
];

function ShoppingBenefits() {
  return (
    <section className="bg-gray-100 py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {benefits.map(({ id, icon: Icon, title, description }) => (
            <div key={id} className="flex flex-col items-center text-center">
              <Icon
                size={32}
                strokeWidth={1.5}
                className="mb-4 text-black"
                aria-hidden="true"
              />

              <h3 className="text-lg font-semibold">{title}</h3>

              <p className="text-sm text-gray-600 mt-2">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ShoppingBenefits;
