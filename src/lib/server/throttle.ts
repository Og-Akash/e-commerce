import "server-only";

/**
 * Slows password guessing and mass sign-up. The counts live in this server's
 * memory: with more than one instance, move them to the database or a shared
 * cache. The client address comes from a proxy header that can be forged unless
 * a trusted proxy sets it, so sign-in is also limited by email.
 */
const WINDOW = 15 * 60 * 1000;

const attempts = new Map<string, { count: number; until: number }>();

function entry(key: string) {
  const now = Date.now();
  const found = attempts.get(key);
  if (found && found.until > now) return found;
  const fresh = { count: 0, until: now + WINDOW };
  attempts.set(key, fresh);
  return fresh;
}

/** Counts one attempt against every key. False if any is at its limit. */
export function takeAttempt(limits: Record<string, number>) {
  if (attempts.size > 5000) {
    for (const [key, value] of attempts) {
      if (value.until <= Date.now()) attempts.delete(key);
    }
  }
  const wanted = Object.entries(limits);
  if (wanted.some(([key, max]) => entry(key).count >= max)) return false;
  for (const [key] of wanted) entry(key).count += 1;
  return true;
}

/** Gives one attempt back, so successful sign-ins don't use up a shared limit. */
export function refundAttempt(key: string) {
  const found = attempts.get(key);
  if (found && found.count > 0) found.count -= 1;
}

export const clearAttempts = (...keys: string[]) =>
  keys.forEach((key) => attempts.delete(key));

export const clientAddress = (headers: Headers) =>
  headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
