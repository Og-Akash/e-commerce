/**
 * The signed admin session token. No `next/*` imports, so both proxy.ts and the
 * server code can use it. Server only: it reads secrets from the environment.
 */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "admin_session";
export const SESSION_SECONDS = 8 * 60 * 60;

type AdminConfig = { email: string; password: string; secret: string };

/** Null when the environment is incomplete or weak: then nobody can sign in. */
export function adminConfig(): AdminConfig | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!email || !password || !secret) return null;
  if (password.length < 12 || secret.length < 32) return null;
  return { email, password, secret };
}

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Takes the same time whether or not the two match. */
export const sameText = (a: string, b: string) =>
  timingSafeEqual(digest(a), digest(b));

/** The password is part of the key, so changing it ends every session. */
const signature = (payload: string, { secret, password }: AdminConfig) =>
  createHmac("sha256", createHmac("sha256", secret).update(password).digest())
    .update(payload)
    .digest("base64url");

export function createToken(config: AdminConfig) {
  const payload = Buffer.from(
    JSON.stringify({
      sub: config.email,
      exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS,
    }),
  ).toString("base64url");
  return `${payload}.${signature(payload, config)}`;
}

/** The signed-in email, or null for a missing, forged or expired token. */
export function readToken(token: string | undefined): string | null {
  const config = adminConfig();
  if (!config || !token) return null;
  const [payload, mac, extra] = token.split(".");
  if (!payload || !mac || extra !== undefined) return null;
  if (!sameText(mac, signature(payload, config))) return null;
  try {
    const { sub, exp } = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    );
    if (sub !== config.email || typeof exp !== "number") return null;
    return exp > Date.now() / 1000 ? config.email : null;
  } catch {
    return null;
  }
}

/** After sign-in, only pages inside the admin are followed. */
export function safeAdminPath(next: unknown) {
  return typeof next === "string" &&
    /^\/admin(\/[\w-]+)*(\?[\w\-.=&%+]*)?$/.test(next) &&
    !next.startsWith("/admin/login")
    ? next
    : "/admin";
}
