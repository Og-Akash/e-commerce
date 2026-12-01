/** Reads form fields on the server. Nothing from the browser is trusted. */
import type { Money } from "@/lib/money";

export function formReader(data: FormData) {
  const errors: Record<string, string> = {};
  const value = (name: string) => {
    const raw = data.get(name);
    return typeof raw === "string" ? raw.trim() : "";
  };
  const fail = (name: string, message: string) => {
    errors[name] ??= message;
  };

  function text(
    name: string,
    { required, max = 120 }: { required?: string; max?: number } = {},
  ) {
    const found = value(name);
    if (required && !found) fail(name, required);
    else if (found.length > max) {
      fail(name, `Use ${max} characters or fewer.`);
    }
    return found;
  }

  /** "499" or "499.50" becomes minor units, without floating point sums. */
  function money(name: string, { optional = false } = {}): Money | undefined {
    const found = value(name);
    if (!found && optional) return undefined;
    const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(found);
    if (!match) {
      fail(name, "Write an amount such as 499 or 499.50.");
      return 0;
    }
    return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  }

  function count(name: string) {
    const found = value(name);
    if (!/^\d{1,6}$/.test(found)) fail(name, "Write a whole number, 0 or more.");
    return Number(found) || 0;
  }

  return {
    value,
    text,
    money,
    count,
    fail,
    /** The failure to send back, or null when every field passed. */
    failure: () =>
      Object.keys(errors).length > 0 ? { ok: false, errors } : null,
  };
}
