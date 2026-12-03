import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

import { db } from "../config/firebase";

export async function getUserProfile(user) {
  const userRef = doc(db, "users", user.uid);

  const userSnap = await getDoc(userRef);

  // Return existing user profile
  if (userSnap.exists()) {
    return userSnap.data();
  }

  // Create a new customer profile
  const userData = {
    uid: user.uid,
    fullName: user.displayName || "",
    email: user.email || "",
    role: "customer",
    createdAt: serverTimestamp(),
  };

  await setDoc(userRef, userData);

  return userData;
}
