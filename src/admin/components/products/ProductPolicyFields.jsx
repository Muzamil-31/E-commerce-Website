import { Field, ErrorMessage } from "formik";

function ProductPolicyFields() {
  const fields = [
    {
      name: "shippingInformation",
      label: "Shipping Information",
      placeholder: "Example: Ships within 3 business days",
    },
    {
      name: "warrantyInformation",
      label: "Warranty Information",
      placeholder: "Example: 2 year warranty",
    },
    {
      name: "returnPolicy",
      label: "Return Policy",
      placeholder: "Example: 30 days return policy",
    },
  ];

  return (
    <div className="border border-gray-200 rounded-xl p-5 space-y-5">
      <h2 className="text-lg font-semibold">Shipping, Warranty & Returns</h2>

      {fields.map((field) => (
        <div key={field.name}>
          <label
            htmlFor={field.name}
            className="block text-sm font-medium mb-2"
          >
            {field.label}
          </label>

          <Field
            id={field.name}
            name={field.name}
            type="text"
            placeholder={field.placeholder}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black"
          />

          <ErrorMessage
            name={field.name}
            component="p"
            className="text-red-500 text-sm mt-1"
          />
        </div>
      ))}
    </div>
  );
}

export default ProductPolicyFields;
