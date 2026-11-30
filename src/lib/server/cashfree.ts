/**
 * The only code that talks to Cashfree. The secret key stays on the server.
 *
 * Test (sandbox) mode unless CASHFREE_ENV is exactly "production", so a
 * half-filled setup can never take real money.
 * API: https://www.cashfree.com/docs/api-reference/payments/latest/orders/create
 */
import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Money } from "@/lib/money";

const API_VERSION = "2026-01-01";
const HOSTS = {
  sandbox: "https://sandbox.cashfree.com/pg",
  production: "https://api.cashfree.com/pg",
};

export type CashfreeMode = keyof typeof HOSTS;

function config() {
  const appId = process.env.CASHFREE_APP_ID?.trim();
  const secret = process.env.CASHFREE_SECRET_KEY?.trim();
  const mode: CashfreeMode =
    process.env.CASHFREE_ENV === "production" ? "production" : "sandbox";
  return appId && secret ? { appId, secret, mode } : null;
}

export const cashfreeMode = () => config()?.mode ?? null;

export class CashfreeError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

async function call<T>(path: string, method = "GET", body?: unknown) {
  const setup = config();
  if (!setup) throw new CashfreeError(0, "not_set_up", "Cashfree is not set up.");
  const response = await fetch(HOSTS[setup.mode] + path, {
    method,
    headers: {
      "x-client-id": setup.appId,
      "x-client-secret": setup.secret,
      "x-api-version": API_VERSION,
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new CashfreeError(
      response.status,
      String(data?.code ?? "unknown"),
      String(data?.message ?? `Cashfree answered ${response.status}.`),
    );
  }
  return data as T;
}

export type CashfreeOrder = {
  order_id: string;
  order_status:
    | "ACTIVE"
    | "PAID"
    | "EXPIRED"
    | "TERMINATED"
    | "TERMINATION_REQUESTED";
  /** Rupees. */
  order_amount: number;
  order_currency: string;
  payment_session_id: string;
};

export function createCashfreeOrder(order: {
  id: string;
  amount: Money;
  customer: { id: string; name: string; email: string; phone: string };
  returnUrl: string;
  /** Cashfree only accepts an https address. */
  notifyUrl?: string;
  expiresAt: Date;
}) {
  const { id, name, email, phone } = order.customer;
  // Cashfree takes 3 to 100 characters for these, so others are left out
  const fits = (value: string) => value.length >= 3 && value.length <= 100;
  return call<CashfreeOrder>("/orders", "POST", {
    order_id: order.id,
    order_amount: order.amount / 100,
    order_currency: "INR",
    customer_details: {
      customer_id: id,
      customer_phone: phone,
      ...(fits(name) ? { customer_name: name } : {}),
      ...(fits(email) ? { customer_email: email } : {}),
    },
    order_meta: {
      return_url: order.returnUrl,
      ...(order.notifyUrl ? { notify_url: order.notifyUrl } : {}),
    },
    order_expiry_time: order.expiresAt.toISOString(),
  });
}

/** Null when Cashfree has never heard of the order. */
export async function getCashfreeOrder(id: string) {
  try {
    return await call<CashfreeOrder>(`/orders/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof CashfreeError && error.status === 404) return null;
    throw error;
  }
}

export const getCashfreePayments = (id: string) =>
  call<
    {
      cf_payment_id: string | number;
      payment_status: string;
      payment_group?: string;
    }[]
  >(`/orders/${encodeURIComponent(id)}/payments`);

/** Asks Cashfree to stop taking payment. A payment already under way may still succeed. */
export const terminateCashfreeOrder = (id: string) =>
  call<CashfreeOrder>(`/orders/${encodeURIComponent(id)}`, "PATCH", {
    order_status: "TERMINATED",
  });

/**
 * A webhook is signed with the secret key over the timestamp followed by the
 * body exactly as sent, so the body must not be parsed first.
 */
export function isSignedByCashfree(
  body: string,
  timestamp: string,
  signature: string,
) {
  const setup = config();
  if (!setup || !timestamp || !signature) return false;
  const expected = Buffer.from(
    createHmac("sha256", setup.secret)
      .update(timestamp + body)
      .digest("base64"),
  );
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
