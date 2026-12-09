export function getPasswordRequirements(password = "") {
  return {
    length: password.length >= 8,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
}

export function calculatePasswordStrength(password = "") {
  const requirements = getPasswordRequirements(password);
  const score = Object.values(requirements).filter(Boolean).length;

  if (!password) {
    return { level: "", score: 0, requirements };
  }

  if (score <= 2) {
    return { level: "Weak", score, requirements };
  }

  if (score <= 4) {
    return { level: "Medium", score, requirements };
  }

  return { level: "Strong", score, requirements };
}