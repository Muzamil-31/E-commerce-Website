import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  verifyPasswordResetCode,
  confirmPasswordReset,
  reload,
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

  try {
    await sendEmailVerification(response.user);
  } catch {
    // Account creation remains successful even if the first verification
    // email cannot be sent; the profile offers a resend action.
  }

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
  await sendPasswordResetEmail(auth, email, {
    url: `${window.location.origin}/login`,
  });
}

export async function resendEmailVerification() {
  if (!auth.currentUser) {
    throw new Error("No authenticated user");
  }

  await sendEmailVerification(auth.currentUser);
}

export async function verifyResetCode(oobCode) {
  return verifyPasswordResetCode(auth, oobCode);
}

export async function confirmResetPassword(oobCode, newPassword) {
  await confirmPasswordReset(auth, oobCode, newPassword);
  if (auth.currentUser) {
    await reload(auth.currentUser).catch(() => {});
  }
}
