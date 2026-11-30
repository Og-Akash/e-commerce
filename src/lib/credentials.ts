/**
 * Rules for names, emails and passwords. Plain functions with no imports, so the
 * server, the browser and scripts/admin.mjs all agree on them.
 */
export const PASSWORD_MIN = 8;
export const ADMIN_PASSWORD_MIN = 12;
/** Hashing costs time and memory, so very long input is refused. */
export const PASSWORD_MAX = 128;
export const NAME_MAX = 80;

export const normaliseEmail = (email: string) => email.trim().toLowerCase();

export const isEmail = (email: string) =>
  email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export function nameProblem(name: string) {
  if (!name) return "Write your name.";
  if (name.length > NAME_MAX) return `Use ${NAME_MAX} characters or fewer.`;
}

export function passwordProblem(password: string, min = PASSWORD_MIN) {
  if (password.length < min) return `Write at least ${min} characters.`;
  if (password.length > PASSWORD_MAX) {
    return `Use ${PASSWORD_MAX} characters or fewer.`;
  }
}
