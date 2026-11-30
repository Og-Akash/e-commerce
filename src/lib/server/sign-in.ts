import "server-only";
import { AuthError, CredentialsSignin } from "next-auth";
import { signIn, TooManyAttempts } from "@/auth";

/** Signs in with a password. Returns the message to show if it failed. */
export async function passwordSignIn(
  email: string,
  password: string,
  portal: "store" | "admin",
) {
  try {
    await signIn("credentials", { email, password, portal, redirect: false });
    return null;
  } catch (error) {
    if (error instanceof TooManyAttempts) {
      return "Too many attempts. Wait 15 minutes, then try again.";
    }
    if (error instanceof CredentialsSignin) {
      // one message for every cause, so it never says which accounts exist
      return "That email and password don’t match.";
    }
    if (error instanceof AuthError) {
      return "Sign-in isn’t working right now. Try again shortly.";
    }
    throw error;
  }
}
