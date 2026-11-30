"use server";

/**
 * Shopper accounts. Every export can be posted to by anyone, so each one reads
 * only the fields it names and checks them here.
 */
import { headers } from "next/headers";
import { auth, signOut } from "@/auth";
import type { ActionResult } from "@/lib/admin/types";
import {
  isEmail,
  nameProblem,
  normaliseEmail,
  passwordProblem,
} from "@/lib/credentials";
import { passwordSignIn } from "@/lib/server/sign-in";
import { clientAddress, takeAttempt } from "@/lib/server/throttle";
import { createCustomer, renameUser } from "@/lib/server/users";

const text = (value: unknown) => (typeof value === "string" ? value : "");

export async function signInCustomer(data: FormData): Promise<ActionResult> {
  const email = normaliseEmail(text(data.get("email")));
  const password = text(data.get("password"));
  const errors: Record<string, string> = {};
  if (!isEmail(email)) errors.email = "Write an email address with an @.";
  if (!password) errors.password = "Write your password.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const failure = await passwordSignIn(email, password, "store");
  return failure ? { ok: false, message: failure } : { ok: true };
}

/** Sign-up makes a customer. Nothing sent here can choose the role. */
export async function registerCustomer(data: FormData): Promise<ActionResult> {
  const name = text(data.get("name")).trim();
  const email = normaliseEmail(text(data.get("email")));
  const password = text(data.get("password"));
  const errors: Record<string, string> = {};
  const badName = nameProblem(name);
  if (badName) errors.name = badName;
  if (!isEmail(email)) errors.email = "Write an email address with an @.";
  const badPassword = passwordProblem(password);
  if (badPassword) errors.password = badPassword;
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const allowed = takeAttempt({
    [`sign-up-client:${clientAddress(await headers())}`]: 10,
    "sign-up-all": 100,
  });
  if (!allowed) {
    return {
      ok: false,
      message: "Too many new accounts just now. Wait 15 minutes, then try again.",
    };
  }
  if (!(await createCustomer(name, email, password))) {
    return {
      ok: false,
      errors: { email: "An account with this email exists. Sign in instead." },
    };
  }
  const failure = await passwordSignIn(email, password, "store");
  return failure ? { ok: false, message: failure } : { ok: true };
}

export async function signOutCustomer() {
  await signOut({ redirect: false });
}

/** Changes the signed-in user's own name; the id comes from the session. */
export async function updateProfileName(name: string): Promise<ActionResult> {
  const session = await auth();
  if (!session) {
    return { ok: false, message: "Your session ended. Sign in again." };
  }
  const wanted = text(name).trim();
  const problem = nameProblem(wanted);
  if (problem) return { ok: false, errors: { name: problem } };
  await renameUser(session.user.id, wanted);
  return { ok: true, message: "Profile saved." };
}
