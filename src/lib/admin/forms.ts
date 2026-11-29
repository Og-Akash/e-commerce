/** Reads form fields on the server. Nothing from the browser is trusted. */
import type { Money } from "@/lib/money";
import { photoLibrary } from "./photos";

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

  /** "68" or "68.50" becomes minor units, without floating point sums. */
  function money(name: string, { optional = false } = {}): Money | undefined {
    const found = value(name);
    if (!found && optional) return undefined;
    const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(found);
    if (!match) {
      fail(name, "Write an amount such as 68 or 68.50.");
      return 0;
    }
    return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  }

  function count(name: string) {
    const found = value(name);
    if (!/^\d{1,6}$/.test(found)) fail(name, "Write a whole number, 0 or more.");
    return Number(found) || 0;
  }

  function photo() {
    const src = value("imageSrc");
    const known = photoLibrary.find((candidate) => candidate.src === src);
    if (!known) fail("imageSrc", "Choose a photograph.");
    const alt = text("imageAlt", {
      required: "Say what the picture shows.",
      max: 200,
    });
    // the crop position belongs to the photograph
    return { src, alt, position: known?.position };
  }

  return {
    value,
    text,
    money,
    count,
    photo,
    fail,
    /** The failure to send back, or null when every field passed. */
    failure: () =>
      Object.keys(errors).length > 0 ? { ok: false, errors } : null,
  };
}
