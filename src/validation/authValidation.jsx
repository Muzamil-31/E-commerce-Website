export function getAuthErrorMessage(error, context = "login") {
  const code = error?.code;

  if (code === "auth/too-many-requests") {
    return "Too many attempts. Please wait and try again.";
  }

  if (context === "login") {
    if (
      code === "auth/invalid-credential" ||
      code === "auth/user-not-found" ||
      code === "auth/wrong-password" ||
      code === "auth/invalid-email"
    ) {
      return "Email or password is incorrect.";
    }

    return "Unable to sign in. Please try again.";
  }

  if (context === "register") {
    if (code === "auth/email-already-in-use") {
      return "An account already exists for this email.";
    }
    if (code === "auth/weak-password") {
      return "Choose a stronger password.";
    }
    if (code === "auth/invalid-email") {
      return "Enter a valid email address.";
    }
  }

  if (context === "reset") {
    if (code === "auth/user-not-found") {
      return "";
    }
    if (code === "auth/invalid-action-code") {
      return "This reset link is invalid or has expired.";
    }
  }

  return "Unable to complete the request. Please try again.";
}