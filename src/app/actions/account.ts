"use server";

/**
 * Shopper accounts. Every export can be posted to by anyone, so each one reads
 * only the fields it names and checks them here.
 */
import { headers } from "next/headers";
import { auth, signOut } from "@/auth";
import type { ActionResult } from "@/lib/admin/types";
import { avatarById } from "@/lib/avatars";
import {
  isEmail,
  nameProblem,
  normaliseEmail,
  passwordProblem,
} from "@/lib/credentials";
import { passwordSignIn } from "@/lib/server/sign-in";
import { clientAddress, takeAttempt } from "@/lib/server/throttle";
import { createCustomer, saveProfile } from "@/lib/server/users";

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

/**
 * Changes the signed-in user's own name and picture; the id comes from the
 * session. The picture is sent as an id, and only a listed one is saved.
 */
export async function updateProfile(
  name: string,
  avatarId: string,
): Promise<ActionResult> {
  const session = await auth();
  if (!session) {
    return { ok: false, message: "Your session ended. Sign in again." };
  }
  const wanted = text(name).trim();
  const avatar = avatarById(text(avatarId));
  const errors: Record<string, string> = {};
  const problem = nameProblem(wanted);
  if (problem) errors.name = problem;
  if (avatarId !== "" && !avatar) errors.avatar = "Choose one of the pictures.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  await saveProfile(session.user.id, wanted, avatar?.src ?? null);
  return { ok: true, message: "Profile saved." };
}
