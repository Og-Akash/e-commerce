"use client";

import type { CartItem } from "@/components/store/cart-line";
import { products } from "@/data/store";
import { demoUser, type Address } from "@/lib/auth";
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

/** Builds a past order for the demo account from catalogue ids. */
function sample(
  id: string,
  placedAt: string,
  status: OrderStatus,
  lines: [string, number][],
): Order {
  const items = lines.map(([productId, quantity]) => {
    const product = products.find((candidate) => candidate.id === productId)!;
    return {
      id: product.id,
      name: product.name,
      variant: product.detail,
      image: product.image,
      unitPrice: product.price,
      quantity,
    };
  });
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const shippingPrice = subtotal >= 15000 ? 0 : 800;
  return {
    id,
    email: demoUser.email,
    placedAt,
    status,
    items,
    subtotal,
    shipping: shippingPrice,
    total: subtotal + shippingPrice,
    deliveryMethod: "Standard delivery",
    address: {
      id: "demo-home",
      name: demoUser.name,
      line1: "Sample Street",
      line2: "",
      city: "Springfield",
      region: "Illinois",
      postcode: "00000",
      country: "United States",
    },
    payment: "Test card ending 4242",
  };
}

const sampleOrders: Order[] = [
  sample("SF-104233", "2026-11-18T10:24:00Z", "shipped", [
    ["grey-duvet-set", 1],
    ["cushion-pair", 1],
  ]),
  sample("SF-103871", "2026-10-02T16:05:00Z", "delivered", [
    ["ceramic-table-lamp", 1],
    ["cup-and-saucer", 4],
  ]),
  sample("SF-102940", "2026-08-21T08:47:00Z", "cancelled", [
    ["striped-throw", 1],
  ]),
];

const orders = createPersistedStore<Order[]>(
  "storefront.orders",
  sampleOrders,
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
