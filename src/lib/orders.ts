/**
 * A shop order as the pages see it. Orders live in the database
 * (src/lib/server/orders.ts). The browser only remembers which one is waiting
 * for payment, so that checkout can pick up where it left off.
 */
import type { CartItem } from "@/components/store/cart-line";
import type { Address } from "@/lib/auth";
import type { Money } from "@/lib/money";
import { createPersistedStore } from "@/lib/persisted";

export type OrderStatus = "processing" | "shipped" | "delivered" | "cancelled";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refund_due"
  | "refunded";

export type Order = {
  id: string;
  email: string;
  /** ISO date and time */
  placedAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  /** A snapshot: later catalogue changes must not rewrite an old order. */
  items: CartItem[];
  subtotal: Money;
  shipping: Money;
  total: Money;
  /** The method's name. */
  deliveryMethod: string;
  address: Address;
  /** A description such as "Cashfree, UPI". Never a card number. */
  payment: string;
  shipment?: {
    courierName: string;
    trackingNumber: string;
    trackingUrl: string;
  };
};

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));

/** The key is what lets a guest back into the order. */
export type PendingPayment = { orderId: string; key: string } | null;

export const pendingPayment = createPersistedStore<PendingPayment>(
  "storefront.pending-payment",
  null,
  (value) =>
    value === null ||
    (typeof (value as { orderId?: unknown })?.orderId === "string" &&
      typeof (value as { key?: unknown })?.key === "string"),
);
