/**
 * The web app's only reads and writes of the users table.
 *
 * Rule: nothing here, or anywhere else under src/, may set `role` to anything
 * but "customer". Each write lists its columns by name, so no field from a
 * request can reach the table by being passed along. Admins are made only by
 * scripts/admin.mjs. Don't add a route or action that changes a role.
 */
import "server-only";
import { database } from "@/prisma/db";
import { hashPassword } from "./password";

const users = () => database().orm.public.User;

export const findSignInUser = (email: string) =>
  users()
    .where({ email })
    .select("id", "name", "email", "role", "passwordHash", "sessionVersion")
    .first();

/** What a session is checked against on each use. */
export const findSessionUser = (id: string) =>
  users()
    .where({ id })
    .select("name", "email", "image", "role", "sessionVersion")
    .first();

function isDuplicate(error: unknown) {
  for (let e = error; e instanceof Error; e = e.cause) {
    if ((e as { sqlState?: string }).sqlState === "23505") return true;
    if ((e as { code?: string }).code === "23505") return true;
  }
  return false;
}

/** Sign-up. It always makes a customer. False if the email is taken. */
export async function createCustomer(
  name: string,
  email: string,
  password: string,
) {
  const passwordHash = await hashPassword(password);
  try {
    await users().create({ name, email, passwordHash, role: "customer" });
    return true;
  } catch (error) {
    if (isDuplicate(error)) return false;
    throw error;
  }
}

/** `image` is the `src` of an avatar in lib/avatars.ts, or null for none. */
export async function saveProfile(
  id: string,
  name: string,
  image: string | null,
) {
  await users().where({ id }).update({ name, image });
}
