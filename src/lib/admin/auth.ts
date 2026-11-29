import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import {
  createToken,
  readToken,
  SESSION_COOKIE,
  SESSION_SECONDS,
  adminConfig,
  sameText,
} from "./session";

export const getAdmin = cache(async () => {
  const email = readToken((await cookies()).get(SESSION_COOKIE)?.value);
  return email ? { email } : null;
});

/**
 * Call this before reading or changing admin data. Server actions can be posted
 * to directly, so hiding a screen is never enough.
 */
export async function requireAdmin() {
  return (await getAdmin()) ?? redirect("/admin/login");
}

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/admin",
} as const;

/** Starts a session if the credentials match. */
export async function startSession(email: string, password: string) {
  const config = adminConfig();
  if (!config) return false;
  // check both, so the time taken does not say which one was wrong
  const emailMatches = sameText(email.trim().toLowerCase(), config.email);
  const passwordMatches = sameText(password, config.password);
  if (!emailMatches || !passwordMatches) return false;
  (await cookies()).set(SESSION_COOKIE, createToken(config), {
    ...cookieOptions,
    maxAge: SESSION_SECONDS,
  });
  return true;
}

export async function endSession() {
  (await cookies()).set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
}
