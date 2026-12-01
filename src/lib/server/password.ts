/**
 * Password hashing with scrypt, from Node itself. Server only. It has no
 * `server-only` import because scripts/admin.mjs uses it too.
 *
 * A stored value reads scrypt$N$r$p$salt$key, so the cost can be raised later
 * without breaking older passwords.
 */
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// one of OWASP's recommended scrypt settings: 32 MB of memory for each hash
const COST = { N: 2 ** 15, r: 8, p: 3 };
const KEY_LENGTH = 32;

function derive(
  password: string,
  salt: Buffer,
  cost: typeof COST,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password.normalize("NFKC"),
      salt,
      KEY_LENGTH,
      { ...cost, maxmem: 64 * 1024 * 1024 },
      (error, key) => (error ? reject(error) : resolve(key)),
    );
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, COST);
  const { N, r, p } = COST;
  return ["scrypt", N, r, p, salt.toString("base64url"), key.toString("base64url")].join("$");
}

/** Checked when there is no account, so a missing one takes as long to refuse. */
const nobody = hashPassword(randomBytes(32).toString("base64url"));

export async function verifyPassword(
  password: string,
  stored: string | null | undefined,
) {
  const [scheme, N, r, p, salt, key] = (stored ?? (await nobody)).split("$");
  if (scheme !== "scrypt" || !key) return false;
  const expected = Buffer.from(key, "base64url");
  const actual = await derive(password, Buffer.from(salt, "base64url"), {
    N: Number(N),
    r: Number(r),
    p: Number(p),
  });
  return (
    expected.length === actual.length &&
    timingSafeEqual(expected, actual) &&
    Boolean(stored)
  );
}
