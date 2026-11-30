"use client";

import type { CartItem } from "@/components/store/cart-line";
import type { Address } from "@/lib/auth";
import type { Money } from "@/lib/money";
import { createPersistedStore } from "@/lib/persisted";

export type OrderStatus = "processing" | "shipped" | "delivered" | "cancelled";

export type Order = {
  id: string;
  email: string;
  /** ISO date and time */
  placedAt: string;
  status: OrderStatus;
  /** A snapshot: later catalogue changes must not rewrite an old order. */
  items: CartItem[];
  subtotal: Money;
  shipping: Money;
  total: Money;
  deliveryMethod: string;
  address: Address;
  /** A description such as "Test card ending 4242". Never a card number. */
  payment: string;
};

const orders = createPersistedStore<Order[]>(
  "storefront.orders",
  [],
  (value) =>
    Array.isArray(value) &&
    value.every(
      (order) => typeof order?.id === "string" && Array.isArray(order?.items),
    ),
);

const newestFirst = (a: Order, b: Order) =>
  b.placedAt.localeCompare(a.placedAt);

export function useOrders(email: string | undefined) {
  const all = orders.useValue();
  return all.filter((order) => order.email === email).sort(newestFirst);
}

export function useOrder(id: string | null) {
  return orders.useValue().find((order) => order.id === id);
}

/** Call from an event handler only: it reads the clock. */
export function placeOrder(
  details: Omit<Order, "id" | "placedAt" | "status">,
) {
  let id: string;
  do {
    id = `SF-${Math.floor(100000 + Math.random() * 900000)}`;
  } while (orders.get().some((order) => order.id === id));
  orders.set((all) => [
    ...all,
    {
      ...details,
      id,
      placedAt: new Date().toISOString(),
      status: "processing",
    },
  ]);
  return id;
}

export const cancelOrder = (id: string) =>
  orders.set((all) =>
    all.map((order) =>
      order.id === id && order.status === "processing"
        ? { ...order, status: "cancelled" }
        : order,
    ),
  );

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(new Date(iso));
