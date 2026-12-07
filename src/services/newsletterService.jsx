import { doc, setDoc, serverTimestamp } from "firebase/firestore";

import { db } from "../config/firebase";
import { newsletterValidation } from "../validation/newsletterValidation";

export async function subscribeNewsletter(values) {
  const validated = await newsletterValidation.validate(values);

  const email = validated.email.trim().toLowerCase();

  // Generate a consistent document ID
  const bytes = new TextEncoder().encode(email);

  const hash = await crypto.subtle.digest("SHA-256", bytes);

  const subscriberId = Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  await setDoc(doc(db, "newsletter", subscriberId), {
    email,
    consent: true,
    status: "subscribed",
    createdAt: serverTimestamp(),
  });

  return {
    success: true,
  };
}
