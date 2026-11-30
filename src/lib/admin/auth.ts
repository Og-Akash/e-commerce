import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { auth } from "@/auth";

/** Admin access ends this long after the password was typed, used or not. */
export const ADMIN_SESSION_SECONDS = 8 * 60 * 60;

/** `auth` has just checked the role and session version in the database. */
export const getAdmin = cache(async () => {
  // reading a session re-encrypts it, which needs randomness and the clock, so
  // wait for a real request and stay out of every prerender
  await connection();
  const session = await auth();
  if (session?.user.role !== "admin") return null;
  if (Date.now() - session.signedInAt > ADMIN_SESSION_SECONDS * 1000) {
    return null;
  }
  return { id: session.user.id, email: session.user.email! };
});

/**
 * Call this before reading or changing admin data. Server actions can be posted
 * to directly, so hiding a screen is never enough.
 */
export async function requireAdmin() {
  return (await getAdmin()) ?? redirect("/admin/login");
}
