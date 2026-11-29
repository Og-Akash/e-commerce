"use client";

/**
 * PRETEND sign-in for the demo. It proves nothing: there is no server, and no
 * password is checked or stored. Replace it with real server-side
 * authentication before any real customer uses the store.
 */
import { createPersistedStore } from "@/lib/persisted";

export type User = { email: string; name: string };

export type Address = {
  id: string;
  name: string;
  line1: string;
  line2: string;
  city: string;
  region: string;
  postcode: string;
  country: string;
};

export const demoUser: User = {
  email: "demo@storefront.example",
  name: "Demo Shopper",
};

const demoAddress: Address = {
  id: "demo-home",
  name: "Demo Shopper",
  line1: "Sample Street",
  line2: "",
  city: "Springfield",
  region: "Illinois",
  postcode: "00000",
  country: "United States",
};

const isObject = (value: unknown) =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const accounts = createPersistedStore<User[]>(
  "storefront.accounts",
  [demoUser],
  Array.isArray,
);

const session = createPersistedStore<string | null>(
  "storefront.session",
  null,
  (value) => value === null || typeof value === "string",
);

/** Saved addresses per email. The first one is the default. */
const addressBook = createPersistedStore<Record<string, Address[]>>(
  "storefront.addresses",
  { [demoUser.email]: [demoAddress] },
  isObject,
);

export const normaliseEmail = (email: string) => email.trim().toLowerCase();

export function useUser(): User | null {
  const email = session.useValue();
  const all = accounts.useValue();
  return all.find((account) => account.email === email) ?? null;
}

export function signIn(email: string) {
  const wanted = normaliseEmail(email);
  if (!accounts.get().some((account) => account.email === wanted)) return false;
  session.set(wanted);
  return true;
}

export function register(user: User) {
  const email = normaliseEmail(user.email);
  if (accounts.get().some((account) => account.email === email)) return false;
  accounts.set((all) => [...all, { email, name: user.name.trim() }]);
  session.set(email);
  return true;
}

export const signOut = () => session.set(null);

export const renameUser = (email: string, name: string) =>
  accounts.set((all) =>
    all.map((account) =>
      account.email === email ? { ...account, name } : account,
    ),
  );

export function useAddresses(email: string | undefined) {
  const book = addressBook.useValue();
  return (email && book[email]) || [];
}

function updateAddresses(
  email: string,
  change: (addresses: Address[]) => Address[],
) {
  addressBook.set((book) => ({ ...book, [email]: change(book[email] ?? []) }));
}

export const saveAddress = (email: string, address: Address) =>
  updateAddresses(email, (all) =>
    all.some((other) => other.id === address.id)
      ? all.map((other) => (other.id === address.id ? address : other))
      : [...all, address],
  );

export const removeAddress = (email: string, id: string) =>
  updateAddresses(email, (all) => all.filter((address) => address.id !== id));

export const makeDefaultAddress = (email: string, id: string) =>
  updateAddresses(email, (all) => [
    ...all.filter((address) => address.id === id),
    ...all.filter((address) => address.id !== id),
  ]);

/** Only same-site paths are followed after sign-in, never another website. */
export function safeNext(next: string | null, fallback = "/account") {
  return next && /^\/(?![/\\])[\w\-./?=&%#]*$/.test(next) ? next : fallback;
}
