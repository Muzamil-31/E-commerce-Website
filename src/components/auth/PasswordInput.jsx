import { useState } from "react";
import { Field, ErrorMessage } from "formik";
import { FiEye, FiEyeOff } from "react-icons/fi";

function PasswordInput({
  label,
  name,
  placeholder,
  autoComplete = "new-password",
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={name} className="block font-medium mb-2">
        {label}
      </label>
      <div className="relative">
        <Field
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-12 outline-none focus:border-black"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-black"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
        >
          {visible ? <FiEyeOff size={20} /> : <FiEye size={20} />}
        </button>
      </div>
      <ErrorMessage
        name={name}
        component="p"
        className="text-red-500 text-sm mt-1"
      />
    </div>
  );
}

export default PasswordInput;