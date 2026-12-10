import { Field, useFormikContext } from "formik";
import { FiCreditCard, FiSmartphone } from "react-icons/fi";
import { FaIndianRupeeSign } from "react-icons/fa6";
const paymentMethods = [
  {
    value: "Cash on Delivery",
    title: "Cash on Delivery",
    description: "Pay when your order arrives",
    icon: FaIndianRupeeSign,
  },
  {
    value: "UPI",
    title: "UPI — Scan & Pay",
    description: "Google Pay, PhonePe, Paytm and BHIM",
    icon: FiSmartphone,
  },
  {
    value: "Bank Account Transfer",
    title: "Bank Account Transfer",
    description: "Transfer using your bank account",
    icon: FiCreditCard,
  },
];

function PaymentMethods() {
  const { values } = useFormikContext();

  return (
    <div>
      <h2 className="text-xl font-bold">Payment Method</h2>

      <p className="text-sm text-gray-500 mt-3 mb-5">
        Choose your preferred payment method.
      </p>

      <div className="space-y-3">
        {paymentMethods.map(({ value, title, description, icon: Icon }) => (
          <label
            key={value}
            className={`flex items-center gap-4 border
                rounded-lg p-4 cursor-pointer
                transition-colors ${
                  values.paymentMethod === value
                    ? "border-black bg-gray-50"
                    : "border-gray-200 hover:border-gray-400"
                }`}
          >
            <Field
              type="radio"
              name="paymentMethod"
              value={value}
              className="w-4 h-4 accent-black"
            />

            <Icon size={24} className="shrink-0" aria-hidden="true" />

            <div>
              <p className="font-medium">{title}</p>

              <p className="text-sm text-gray-500 mt-1">{description}</p>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}

export default PaymentMethods;
