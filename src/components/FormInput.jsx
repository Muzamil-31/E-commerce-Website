import { Field, ErrorMessage } from "formik";

function FormInput({ label, name, type = "text", placeholder }) {
  return (
    <div>
      <label htmlFor={name} className="block font-medium mb-2">
        {label}
      </label>

      <Field
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-black"
      />

      <ErrorMessage
        name={name}
        component="p"
        className="text-red-500 text-sm mt-1"
      />
    </div>
  );
}

export default FormInput;
