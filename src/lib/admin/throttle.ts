import "server-only";

/**
 * Slows password guessing. The counts live in this server's memory: with more
 * than one instance, move them to the database or a shared cache. The client
 * address comes from a proxy header, so the overall limit backs it up.
 */
const WINDOW = 15 * 60 * 1000;
const PER_CLIENT = 5;
const OVERALL = 50;

const attempts = new Map<string, { count: number; until: number }>();

function entry(key: string) {
  const now = Date.now();
  const found = attempts.get(key);
  if (found && found.until > now) return found;
  const fresh = { count: 0, until: now + WINDOW };
  attempts.set(key, fresh);
  return fresh;
}

/** Counts one attempt. False once either limit is passed. */
export function takeAttempt(client: string) {
  if (attempts.size > 1000) attempts.clear();
  const mine = entry(`client:${client}`);
  if (mine.count >= PER_CLIENT) return false;
  const all = entry("all");
  if (all.count >= OVERALL) return false;
  mine.count += 1;
  all.count += 1;
  return true;
}

export const clearAttempts = (client: string) =>
  attempts.delete(`client:${client}`);
