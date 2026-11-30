"use server";

/**
 * Checkout and the shopper's side of an order. Every export can be posted to by
 * anyone, so each one checks what it is sent. An order is only shown or changed
 * for someone with its key, or signed in as the account that placed it.
 */
import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/auth";
import {
  addressErrors,
  addressFields,
  MAX_LINES,
  MAX_QUANTITY,
  normalisePhone,
  PHONE_ERROR,
  type AddressInput,
} from "@/lib/checkout";
import { isEmail, normaliseEmail } from "@/lib/credentials";
import type { Order } from "@/lib/orders";
import {
  cashfreeMode,
  createCashfreeOrder,
  getCashfreeOrder,
  type CashfreeMode,
} from "@/lib/server/cashfree";
import { CATALOGUE_TAG } from "@/lib/server/catalogue";
import {
  abandonOrder,
  CheckoutRefused,
  closeOrder,
  createUnpaidOrder,
  findOrder,
  isOrderId,
  isOrderKey,
  orderKey,
  releaseExpiredOrders,
  settlePayment,
} from "@/lib/server/orders";
import { siteOrigin } from "@/lib/server/site";
import { clientAddress, takeAttempt } from "@/lib/server/throttle";

const text = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

type Fields = Partial<Record<string, unknown>>;
const object = (value: unknown): Fields =>
  typeof value === "object" && value !== null ? (value as Fields) : {};

type PaymentStart =
  | {
      ok: true;
      orderId: string;
      key: string;
      session: string;
      mode: CashfreeMode;
    }
  | { ok: false; message?: string; errors?: Record<string, string> };

const NOT_SET_UP = "Online payment isn’t set up yet, so orders can’t be placed.";
const UNAVAILABLE =
  "The payment service didn’t answer. Nothing was charged. Try again in a moment.";

/** Stock changed, so shop pages must be built again. */
const stockChanged = () => updateTag(CATALOGUE_TAG);

function readLines(value: unknown) {
  if (!Array.isArray(value) || !value.length || value.length > MAX_LINES) {
    return null;
  }
  const lines = value.map((entry) => {
    const { id, quantity } = object(entry);
    return { id: text(id), quantity: Number(quantity) };
  });
  const good = lines.every(
    (line) =>
      line.id &&
      line.id.length <= 80 &&
      Number.isInteger(line.quantity) &&
      line.quantity >= 1 &&
      line.quantity <= MAX_QUANTITY,
  );
  return good && new Set(lines.map((l) => l.id)).size === lines.length
    ? lines
    : null;
}

/**
 * Places an unpaid order and opens its payment at Cashfree. Prices are never
 * taken from the request; `expectedTotal` is only compared.
 */
export async function startCheckout(input: unknown): Promise<PaymentStart> {
  const mode = cashfreeMode();
  if (!mode) return { ok: false, message: NOT_SET_UP };

  const request = object(input);
  const session = await auth();
  // a signed-in shopper's order carries the account's email
  const email = session?.user.email ?? normaliseEmail(text(request.email));
  const phone = normalisePhone(text(request.phone));
  const sent = object(request.address);
  const address = Object.fromEntries(
    addressFields.map((field) => [field, text(sent[field])]),
  ) as AddressInput;
  const errors: Record<string, string> = { ...addressErrors(address) };
  if (!isEmail(email)) errors.email = "Write an email address with an @.";
  if (!phone) errors.phone = PHONE_ERROR;
  if (!phone || Object.keys(errors).length > 0) return { ok: false, errors };

  const lines = readLines(request.lines);
  const delivery = request.delivery;
  if (!lines || (delivery !== "standard" && delivery !== "express")) {
    return { ok: false, message: "Your cart couldn’t be read. Reload the page." };
  }

  // each order holds stock, so one visitor can't make them endlessly
  const incoming = await headers();
  if (
    !takeAttempt({
      [`checkout:${clientAddress(incoming)}`]: 10,
      "checkout-all": 200,
    })
  ) {
    return {
      ok: false,
      message: "Too many checkouts just now. Wait 15 minutes, then try again.",
    };
  }

  let released = false;
  try {
    // an earlier try by the same shopper must not hold the stock they want now
    const previous = object(request.previous);
    if (
      isOrderId(previous.orderId) &&
      isOrderKey(previous.orderId, previous.key)
    ) {
      released = await abandonOrder(previous.orderId);
      const earlier = await findOrder(previous.orderId);
      if (earlier?.paymentStatus === "paid" && earlier.status === "processing") {
        // paid after all: don't take the money twice
        return {
          ok: false,
          message: `Your earlier order ${earlier.id} is already paid. Check it before ordering again.`,
        };
      }
    }
    released = (await releaseExpiredOrders()) || released;
  } catch (error) {
    console.error("Couldn't tidy earlier orders:", (error as Error).message);
  }
  if (released) stockChanged();

  let order;
  try {
    order = await createUnpaidOrder({
      userId: session?.user.id ?? null,
      email,
      phone,
      address,
      delivery,
      lines,
      expectedTotal: Number(request.expectedTotal),
    });
  } catch (error) {
    if (error instanceof CheckoutRefused) {
      // the page may be showing an old price or stock
      stockChanged();
      return { ok: false, message: error.message };
    }
    throw error;
  }

  const key = orderKey(order.id);
  try {
    const origin = siteOrigin(incoming);
    const opened = await createCashfreeOrder({
      id: order.id,
      amount: order.total,
      customer: {
        // letters and digits only
        id: (session?.user.id ?? order.id).replace(/[^A-Za-z0-9]/g, ""),
        name: address.name,
        email,
        phone,
      },
      returnUrl: `${origin}/order-confirmation?order=${order.id}&key=${key}`,
      notifyUrl: origin.startsWith("https://")
        ? `${origin}/api/payments/cashfree/webhook`
        : undefined,
      expiresAt: order.expiresAt,
    });
    stockChanged();
    return {
      ok: true,
      orderId: order.id,
      key,
      session: opened.payment_session_id,
      mode,
    };
  } catch (error) {
    // no payment can follow, so the stock goes straight back
    console.error(
      `Cashfree didn't open payment for ${order.id}:`,
      (error as Error).message,
    );
    await closeOrder(order.id, { onlyUnpaid: true });
    stockChanged();
    return { ok: false, message: UNAVAILABLE };
  }
}

/** The order, if the caller may see it. */
async function visibleOrder(orderId: unknown, key: unknown) {
  if (!isOrderId(orderId)) return undefined;
  const hasKey = isOrderKey(orderId, key);
  const found = await findOrder(orderId);
  if (!found) return undefined;
  if (!hasKey) {
    const session = await auth();
    if (!session || found.userId !== session.user.id) return undefined;
  }
  return found;
}

const shown = ({ userId, ...order }: Order & { userId: string | null }) => ({
  order: order as Order,
  accountId: userId,
});

/** For the page Cashfree sends the shopper back to. */
export async function checkOrderPayment(orderId: unknown, key: unknown) {
  const before = await visibleOrder(orderId, key);
  if (!before) return { found: false as const };
  let unchecked = false;
  if (
    before.paymentStatus === "pending" &&
    takeAttempt({ [`payment-check:${clientAddress(await headers())}`]: 90 })
  ) {
    try {
      if (await settlePayment(before.id)) stockChanged();
    } catch (error) {
      console.error(`Couldn't check ${before.id}:`, (error as Error).message);
      unchecked = true;
    }
  }
  const { order, accountId } = shown((await findOrder(before.id))!);
  const session = await auth();
  return {
    found: true as const,
    order,
    unchecked,
    mine: Boolean(session && accountId === session.user.id),
  };
}

/** Opens payment again for an order that is still waiting for it. */
export async function resumePayment(
  orderId: unknown,
  key: unknown,
): Promise<PaymentStart> {
  const order = await visibleOrder(orderId, key);
  const mode = cashfreeMode();
  if (!mode) return { ok: false, message: NOT_SET_UP };
  if (order?.paymentStatus !== "pending") {
    return { ok: false, message: "This order isn’t waiting for payment." };
  }
  try {
    const remote = await getCashfreeOrder(order.id);
    if (remote?.order_status === "ACTIVE") {
      return {
        ok: true,
        orderId: order.id,
        key: orderKey(order.id),
        session: remote.payment_session_id,
        mode,
      };
    }
    return {
      ok: false,
      message: "This payment has closed. Check the order again.",
    };
  } catch {
    return { ok: false, message: UNAVAILABLE };
  }
}

/**
 * Cancels the caller's order while it is processing. An unpaid one is first
 * closed at Cashfree; a paid one is marked for a refund.
 */
export async function cancelMyOrder(orderId: unknown, key?: unknown) {
  const order = await visibleOrder(orderId, key);
  if (!order) return { ok: false, message: "We can’t find that order." };
  // a key only lets its holder drop an unpaid order; the rest needs the account
  const session = await auth();
  const owner = Boolean(session && order.userId === session.user.id);
  try {
    let done = false;
    if (order.paymentStatus === "pending") {
      done = await abandonOrder(order.id);
    } else if (owner) {
      done = await closeOrder(order.id);
    }
    if (done) {
      stockChanged();
      revalidatePath("/account", "layout");
    }
    const now = (await findOrder(order.id))!;
    if (now.status !== "cancelled") {
      return {
        ok: false,
        message:
          now.paymentStatus === "paid" && !owner
            ? "This order is already paid. Sign in to its account, or contact us."
            : "The order couldn’t be cancelled just now. Try again in a moment.",
      };
    }
    return {
      ok: true,
      message:
        now.paymentStatus === "refund_due"
          ? "Your order is cancelled. A refund is due."
          : "Your order is cancelled.",
    };
  } catch (error) {
    console.error(`Couldn't cancel ${order.id}:`, (error as Error).message);
    return { ok: false, message: UNAVAILABLE };
  }
}
