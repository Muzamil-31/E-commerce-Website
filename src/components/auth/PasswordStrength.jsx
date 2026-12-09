import { calculatePasswordStrength } from "../../utils/calculatePasswordStrength";

const labels = {
  length: "At least 8 characters",
  lowercase: "One lowercase letter",
  uppercase: "One uppercase letter",
  number: "One number",
  special: "One special character",
};

function PasswordStrength({ password = "" }) {
  const { level, score, requirements } =
    calculatePasswordStrength(password);

  const colors = {
    Weak: "bg-red-500",
    Medium: "bg-yellow-500",
    Strong: "bg-green-600",
  };

  if (!password) {
    return null;
  }

  return (
    <div className="mt-3" aria-live="polite">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium">Password strength</span>
        <span
          className={`text-sm font-semibold ${
            level === "Weak"
              ? "text-red-600"
              : level === "Medium"
                ? "text-yellow-600"
                : "text-green-700"
          }`}
        >
          {level}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1 mb-3">
        {[1, 2, 3, 4, 5].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded ${
              step <= score ? colors[level] : "bg-gray-200"
            }`}
          />
        ))}
      </div>
      <ul className="grid gap-1 text-sm">
        {Object.entries(labels).map(([key, label]) => (
          <li
            key={key}
            className={
              requirements[key] ? "text-green-700" : "text-gray-500"
            }
          >
            {requirements[key] ? "\u2713" : "\u2022"} {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PasswordStrength;