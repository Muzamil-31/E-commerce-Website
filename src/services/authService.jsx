import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";

import { auth } from "../config/firebase";

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account",
});

// Register
export async function registerUser(fullName, email, password) {
  const response = await createUserWithEmailAndPassword(auth, email, password);

  await updateProfile(response.user, {
    displayName: fullName,
  });

  return response.user;
}

// Email Login
export async function loginUser(email, password) {
  const response = await signInWithEmailAndPassword(auth, email, password);

  return response.user;
}

// Google Login
export async function loginWithGoogle() {
  const response = await signInWithPopup(auth, googleProvider);

  return response.user;
}

// Logout
export async function logoutUser() {
  await signOut(auth);
}

// Forgot Password
export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}
