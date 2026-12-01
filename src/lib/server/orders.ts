/**
 * Shop orders in the database and their payment.
 *
 * - The server works out every price from the database. The browser only says
 *   which products, how many, and which delivery method.
 * - Stock is taken when the order is made and given back if it isn't paid.
 * - An order is paid only when Cashfree itself says so. The redirect back and
 *   the webhook are just reasons to ask.
 *
 * Nothing here checks who is asking. Every caller must.
 */
import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { connection } from "next/server";
import { auth } from "@/auth";
import type { ShippingId } from "@/data/store";
import type { Order } from "@/lib/orders";
import { database } from "@/prisma/db";
import {
  cashfreeMode,
  CashfreeError,
  getCashfreeOrder,
  getCashfreePayments,
  terminateCashfreeOrder,
  type CashfreeOrder,
} from "./cashfree";
import { photoOf } from "./rows";

/** How long an unpaid order keeps its stock. */
export const PAYMENT_MINUTES = 30;

type Transaction = Parameters<
  Parameters<ReturnType<typeof database>["transaction"]>[0]
>[0];

/* Ids and access */

// no 0, O, 1 or I, so an id can be read out loud
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const newOrderId = () =>
  `SF-${[...randomBytes(10)].map((byte) => LETTERS[byte % 32]).join("")}`;

export const isOrderId = (value: unknown): value is string =>
  typeof value === "string" && /^SF-[A-Z0-9]{4,20}$/.test(value);

/** Lets whoever placed an order see it without an account. */
export function orderKey(id: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set.");
  return createHmac("sha256", secret)
    .update(`order:${id}`)
    .digest("base64url")
    .slice(0, 32);
}

export function isOrderKey(id: string, key: unknown) {
  if (typeof key !== "string") return false;
  const expected = Buffer.from(orderKey(id));
  const given = Buffer.from(key);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/* Reading */

async function read(filter: { id: string } | { userId: string }) {
  const { Order: orders, DeliveryMethod } = database().orm.public;
  const [rows, methods] = await Promise.all([
    orders
      .where(filter)
      .include("items", (items) => items.orderBy((i) => i.id.asc()))
      .orderBy((o) => o.placedAt.desc())
      .all(),
    DeliveryMethod.all(),
  ]);
  return rows.map(
    (row): Order & { userId: string | null } => ({
      id: row.id,
      userId: row.userId,
      email: row.customerEmail,
      placedAt: row.placedAt.toISOString(),
      status: row.status,
      paymentStatus: row.paymentStatus,
      items: row.items.map((item) => ({
        id: item.productId,
        name: item.name,
        variant: item.variant,
        image: photoOf(item),
        unitPrice: item.unitPrice,
        quantity: item.quantity,
      })),
      subtotal: row.subtotal,
      shipping: row.shipping,
      total: row.total,
      deliveryMethod:
        methods.find((method) => method.id === row.deliveryMethod)?.name ??
        row.deliveryMethod,
      address: {
        id: "order-address",
        name: row.addressName,
        line1: row.addressLine1,
        line2: row.addressLine2,
        city: row.city,
        region: row.region,
        postcode: row.postcode,
        country: row.country,
      },
      payment: row.payment,
      shipment: row.courierId
        ? {
            courierName: row.courierName!,
            trackingNumber: row.trackingNumber!,
            trackingUrl: row.trackingUrl!,
          }
        : undefined,
    }),
  );
}

export const findOrder = async (id: string) => (await read({ id })).at(0);
export const ordersOfUser = (userId: string) => read({ userId });

/** The signed-in shopper's own orders, for their account pages. */
export async function myOrders(): Promise<Order[]> {
  // reading the session needs a request, so nothing here is prerendered
  await connection();
  const session = await auth();
  if (!session) return [];
  return (await ordersOfUser(session.user.id)).map((order) => {
    const { userId: _owner, ...shown } = order;
    void _owner;
    return shown;
  });
}

/* Making an order */

export type NewOrder = {
  userId: string | null;
  email: string;
  phone: string;
  delivery: ShippingId;
  address: {
    name: string;
    line1: string;
    line2: string;
    city: string;
    region: string;
    postcode: string;
    country: string;
  };
  lines: { id: string; quantity: number }[];
  /** The total the shopper was shown. */
  expectedTotal: number;
};

export class CheckoutRefused extends Error {}

/**
 * Checks the cart against the database, takes the stock and writes the order,
 * all or nothing.
 */
export function createUnpaidOrder(order: NewOrder) {
  const id = newOrderId();
  const expiresAt = new Date(Date.now() + PAYMENT_MINUTES * 60_000);
  return database().transaction(async (tx) => {
    const {
      Product,
      Order: orders,
      OrderItem,
      OrderEvent,
      DeliverySettings,
      DeliveryMethod,
    } = tx.orm.public;

    const items = [];
    // always locked in the same order, so two checkouts can't deadlock
    for (const line of [...order.lines].sort((a, b) => a.id.localeCompare(b.id))) {
      const product = await Product.where({ id: line.id }).forUpdate().first();
      if (!product || product.status !== "active") {
        throw new CheckoutRefused(
          "Something in your cart is no longer sold. Check your cart.",
        );
      }
      if (product.stock < line.quantity) {
        throw new CheckoutRefused(
          product.stock === 0
            ? `${product.name} has sold out.`
            : `Only ${product.stock} of ${product.name} left. Lower the quantity.`,
        );
      }
      await Product.where({ id: product.id }).update({
        stock: product.stock - line.quantity,
      });
      items.push({ product, quantity: line.quantity });
    }

    const [settings, method] = await Promise.all([
      DeliverySettings.first({ id: 1 }),
      DeliveryMethod.first({ id: order.delivery }),
    ]);
    if (!settings || !method) throw new Error("Delivery settings are missing.");
    const subtotal = items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );
    const shipping =
      order.delivery === "standard" && subtotal >= settings.freeFrom
        ? 0
        : method.price;
    const total = subtotal + shipping;
    if (total !== order.expectedTotal) {
      // thrown, so the stock goes back
      throw new CheckoutRefused(
        "A price has changed since you opened checkout. Check the new total, then pay again.",
      );
    }

    await orders.create({
      id,
      userId: order.userId,
      customerName: order.address.name,
      customerEmail: order.email,
      customerPhone: order.phone,
      subtotal,
      shipping,
      total,
      deliveryMethod: order.delivery,
      addressName: order.address.name,
      addressLine1: order.address.line1,
      addressLine2: order.address.line2,
      city: order.address.city,
      region: order.address.region,
      postcode: order.address.postcode,
      country: order.address.country,
      payment: "Online, not paid yet",
      paymentStatus: "pending",
      paymentExpiresAt: expiresAt,
    });
    for (const { product, quantity } of items) {
      await OrderItem.create({
        orderId: id,
        productId: product.id,
        name: product.name,
        variant: product.detail,
        imageSrc: product.imageSrc,
        imageAlt: product.imageAlt,
        imagePosition: product.imagePosition,
        unitPrice: product.price,
        quantity,
      });
    }
    await OrderEvent.create({ orderId: id, status: "processing" });
    return { id, total, expiresAt };
  });
}

/* Cancelling */

async function restock(tx: Transaction, orderId: string) {
  const { OrderItem, Product } = tx.orm.public;
  const items = await OrderItem.where({ orderId }).all();
  for (const item of items.sort((a, b) => a.productId.localeCompare(b.productId))) {
    const product = await Product.where({ id: item.productId })
      .forUpdate()
      .first();
    // a product deleted since has no stock to give back
    if (product) {
      await Product.where({ id: product.id }).update({
        stock: product.stock + item.quantity,
      });
    }
  }
}

/**
 * Cancels an order that hasn't been shipped and puts its stock back. A paid one
 * is marked as owing a refund; the money is returned from Cashfree's dashboard.
 * False if the order had moved on. `onlyUnpaid` leaves a paid order alone.
 */
export function closeOrder(id: string, { onlyUnpaid = false } = {}) {
  return database().transaction(async (tx) => {
    const { Order: orders, OrderEvent } = tx.orm.public;
    // locked, so the stock can't be given back twice
    const order = await orders.where({ id }).forUpdate().first();
    if (order?.status !== "processing") return false;
    const paid = order.paymentStatus === "paid";
    if (paid && onlyUnpaid) return false;
    await orders.where({ id }).update({
      status: "cancelled",
      paymentStatus: paid ? "refund_due" : "failed",
      ...(paid ? {} : { payment: "Not paid" }),
    });
    await OrderEvent.create({ orderId: id, status: "cancelled" });
    await restock(tx, id);
    return true;
  });
}

/* Payment */

const GROUPS: Record<string, string> = {
  upi: "UPI",
  credit_card: "credit card",
  debit_card: "debit card",
  net_banking: "net banking",
  wallet: "wallet",
};

/** Cashfree says PAID: check the amount, then record it. */
async function recordPayment(id: string, remote: CashfreeOrder) {
  const order = await database().orm.public.Order.first({ id });
  if (!order) return;
  if (
    remote.order_currency !== "INR" ||
    Math.round(remote.order_amount * 100) !== order.total
  ) {
    console.error(`Payment for ${id} doesn't match the order total. Left unpaid.`);
    return;
  }
  const success = (await getCashfreePayments(id)).find(
    (payment) => payment.payment_status === "SUCCESS",
  );
  const how = success?.payment_group ? GROUPS[success.payment_group] : undefined;
  const test = cashfreeMode() === "sandbox" ? " (test)" : "";
  const payment = `Cashfree${how ? `, ${how}` : ""}${test}`;
  const paymentRef = success ? String(success.cf_payment_id) : null;

  await database().transaction(async (tx) => {
    const { Order: orders } = tx.orm.public;
    const current = await orders.where({ id }).forUpdate().first();
    if (!current) return;
    if (current.paymentStatus === "pending") {
      await orders.where({ id }).update({ paymentStatus: "paid", payment, paymentRef });
    } else if (current.paymentStatus === "failed") {
      // paid after it was cancelled and its stock released: the money goes back
      await orders
        .where({ id })
        .update({ paymentStatus: "refund_due", payment, paymentRef });
    }
  });
}

/** An order Cashfree never received is given up on after this. */
const NEVER_SENT_MS = 5 * 60_000;

/**
 * Asks Cashfree where an unpaid order stands and records the answer. Safe to
 * call any number of times. Returns true if stock was put back.
 */
export async function settlePayment(id: string) {
  const order = await database().orm.public.Order.first({ id });
  // "failed" is asked about too, in case money arrived late
  if (!order || !["pending", "failed"].includes(order.paymentStatus)) {
    return false;
  }
  const remote = await getCashfreeOrder(id);
  if (!remote) {
    if (Date.now() - order.placedAt.getTime() < NEVER_SENT_MS) return false;
    return closeOrder(id, { onlyUnpaid: true });
  }
  if (remote.order_status === "PAID") {
    await recordPayment(id, remote);
    return false;
  }
  if (
    remote.order_status === "EXPIRED" ||
    remote.order_status === "TERMINATED"
  ) {
    return closeOrder(id, { onlyUnpaid: true });
  }
  return false;
}

/**
 * Gives up on an unpaid order: Cashfree is told to stop first, then the stock
 * goes back. If the money has already arrived the order is left paid. Returns
 * true if stock was put back.
 */
export async function abandonOrder(id: string) {
  const order = await database().orm.public.Order.first({ id });
  if (order?.paymentStatus !== "pending") return false;
  try {
    await terminateCashfreeOrder(id);
  } catch (error) {
    // refused for an order that is paid, over, or unknown: settle finds which
    if (!(error instanceof CashfreeError) || error.status === 0) throw error;
  }
  const released = await settlePayment(id);
  if (released) return true;
  const remote = await getCashfreeOrder(id);
  // a payment that succeeds after this is caught as a refund by settlePayment
  if (!remote || remote.order_status === "TERMINATION_REQUESTED") {
    return closeOrder(id, { onlyUnpaid: true });
  }
  return false;
}

/** Releases stock held by orders whose time to pay ran out. */
export async function releaseExpiredOrders() {
  const expired = await database()
    .orm.public.Order.where({ paymentStatus: "pending" })
    .where((o) => o.paymentExpiresAt.lt(new Date(Date.now() - 2 * 60_000)))
    .select("id")
    .limit(5)
    .all();
  let released = false;
  for (const { id } of expired) {
    try {
      released = (await settlePayment(id)) || released;
    } catch (error) {
      console.error(`Couldn't check ${id}:`, (error as Error).message);
    }
  }
  return released;
}
