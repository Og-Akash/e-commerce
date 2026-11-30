/**
 * Checkout rules shared by the browser, which answers quickly, and the server,
 * which decides.
 */
import { countries } from "@/data/store";

/** The most of one product, and the most different products, in an order. */
export const MAX_QUANTITY = 10;
export const MAX_LINES = 50;

export const PHONE_ERROR =
  "Write a 10-digit Indian mobile number, or another with + and the country code.";

/** The form Cashfree takes, or null. */
export function normalisePhone(raw: string) {
  const value = raw.replace(/[\s()-]/g, "");
  const indian = /^(?:\+91|91|0)?([6-9]\d{9})$/.exec(value);
  if (indian) return indian[1];
  return /^\+(?!91)\d{8,15}$/.test(value) ? value : null;
}

export const addressFields = [
  "name",
  "line1",
  "line2",
  "city",
  "region",
  "postcode",
  "country",
] as const;

export type AddressInput = Record<(typeof addressFields)[number], string>;

const required: Partial<Record<keyof AddressInput, string>> = {
  name: "Write the recipient’s full name.",
  line1: "Write the street address.",
  city: "Write the town or city.",
  region: "Write the state, province or region.",
  postcode: "Write the postcode or ZIP code.",
};

export function addressErrors(address: AddressInput) {
  const errors: Partial<Record<keyof AddressInput, string>> = {};
  for (const field of addressFields) {
    const limit = field === "postcode" ? 20 : 120;
    if (!address[field] && required[field]) errors[field] = required[field];
    else if (address[field].length > limit) {
      errors[field] = `Use ${limit} characters or fewer.`;
    }
  }
  if (!(countries as readonly string[]).includes(address.country)) {
    errors.country = "Choose a country.";
  }
  return errors;
}
