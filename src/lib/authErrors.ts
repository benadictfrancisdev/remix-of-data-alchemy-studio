// Turns any sign-up / login failure into a message a person can act on.
const MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "Email or password is incorrect. Check both and try again.",
  "auth/wrong-password": "Email or password is incorrect. Check both and try again.",
  "auth/user-not-found": "No account found for this email. Sign up to create one.",
  "auth/invalid-login-credentials": "Email or password is incorrect. Check both and try again.",
  "auth/email-already-in-use": "This email is already registered. Log in instead.",
  "auth/weak-password": "Password is too weak. Use at least 6 characters.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/missing-password": "Enter your password.",
  "auth/user-disabled": "This account has been disabled. Contact spaceforge26@gmail.com.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes, then try again.",
  "auth/network-request-failed": "No connection to the sign-in service. Check your internet and try again.",
  "auth/popup-closed-by-user": "Google sign-in was closed before it finished. Try again.",
  "auth/cancelled-popup-request": "Google sign-in was closed before it finished. Try again.",
  "auth/popup-blocked": "Your browser blocked the Google sign-in window. Allow pop-ups for this site and try again.",
  "auth/unauthorized-domain": "Google sign-in is not enabled for this web address yet. Use email and password instead.",
  "auth/operation-not-allowed": "This sign-in method is turned off. Use another way to sign in.",
  "auth/account-exists-with-different-credential": "This email already uses a different sign-in method. Use that method instead.",
  "auth/internal-error": "The sign-in service had a problem. Try again in a moment.",
};

export function authErrorMessage(error: unknown, action: "login" | "signup" | "google" = "login"): string {
  const fallback = action === "signup" ? "We couldn't create your account. Please try again." : action === "google" ? "Google sign-in failed. Please try again." : "We couldn't sign you in. Please try again.";
  if (!error) return fallback;
  const code = typeof (error as { code?: unknown }).code === "string" ? (error as { code: string }).code : "";
  const text = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  const found = code || /auth\/[a-z-]+/.exec(text)?.[0] || "";
  if (MESSAGES[found]) return MESSAGES[found];
  if (/Invalid login credentials/i.test(text)) return MESSAGES["auth/invalid-credential"];
  if (/already registered/i.test(text)) return MESSAGES["auth/email-already-in-use"];
  return found ? `${fallback} (${found.replace("auth/", "")})` : fallback;
}
