"use client";

/**
 * Who is signed in, for the shop's screens. This only decides what to show: the
 * server checks the session again for anything that matters. Sign-in is in
 * src/auth.ts and src/app/actions/account.ts.
 *
 * Saved addresses are still demo data kept in this browser.
 */
import { useSession } from "next-auth/react";
import { createPersistedStore } from "@/lib/persisted";

export type User = {
  email: string;
  name: string;
  /** The chosen avatar's address, or null. */
  avatar: string | null;
};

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

export function useUser(): User | null {
  const user = useSession().data?.user;
  return user?.email
    ? {
        email: user.email,
        name: user.name || user.email,
        avatar: user.image ?? null,
      }
    : null;
}

/** False until the first answer about the session has arrived. */
export function useAuthReady() {
  const { status, data } = useSession();
  // a later refresh keeps the old answer, so screens don't blink
  return status !== "loading" || Boolean(data);
}

const isObject = (value: unknown) =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Saved addresses per email. The first one is the default. */
const addressBook = createPersistedStore<Record<string, Address[]>>(
  "storefront.addresses",
  {},
  isObject,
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
