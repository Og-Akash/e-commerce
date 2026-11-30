"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  cancelMyOrder,
  checkOrderPayment,
  resumePayment,
} from "@/app/actions/checkout";
import { EmptyState } from "@/components/store/empty-state";
import { PageLoading, PageShell } from "@/components/store/page-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { openCashfree } from "@/lib/cashfree-checkout";
import { clearCart } from "@/lib/cart";
import { pendingPayment, type Order } from "@/lib/orders";
import { OrderDetailBody } from "./order-summary-detail";
import { useReturnFromBack } from "./pending-notice";

type Answer = Awaited<ReturnType<typeof checkOrderPayment>>;

/** A payment can take a few seconds to be confirmed, so it is asked again. */
const RECHECKS = 4;
const RECHECK_MS = 3000;

export function Confirmation() {
  const params = useSearchParams();
  const id = params.get("order") ?? "";
  const key = params.get("key") ?? "";
  // keyed so one order's answer never shows for another
  return <Result key={`${id}:${key}`} id={id} orderKey={key} />;
}

/** The cart is emptied once, for the order it was paid in. */
function settleCart(order: Order) {
  if (pendingPayment.get()?.orderId !== order.id) return;
  if (order.paymentStatus === "pending") return;
  if (order.paymentStatus === "paid") clearCart();
  pendingPayment.set(null);
}

function Result({ id, orderKey }: { id: string; orderKey: string }) {
  const [answer, setAnswer] = useState<Answer>();
  const [broken, setBroken] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const check = useCallback(async () => {
    try {
      const next = await checkOrderPayment(id, orderKey);
      setBroken(false);
      setAnswer(next);
      if (next.found) settleCart(next.order);
      return next;
    } catch {
      setBroken(true);
    }
  }, [id, orderKey]);

  // runs again each time the page is shown
  useEffect(() => {
    let stopped = false;
    let timer: number | undefined;
    async function look(left: number) {
      const next = await check();
      if (!stopped && next?.found && next.order.paymentStatus === "pending" && left > 0) {
        timer = window.setTimeout(() => look(left - 1), RECHECK_MS);
      }
    }
    timer = window.setTimeout(() => look(RECHECKS), 0);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      setBusy(false);
      setMessage("");
    };
  }, [check]);

  useReturnFromBack(
    useCallback(() => {
      setBusy(false);
      void check();
    }, [check]),
  );

  if (!answer) {
    return broken ? (
      <PageShell title="Order confirmation">
        <EmptyState
          title="We couldn’t check your order"
          action={<Button onClick={() => check()}>Try again</Button>}
        >
          Check your connection.
        </EmptyState>
      </PageShell>
    ) : (
      <PageLoading label="Checking your payment" />
    );
  }

  if (!answer.found) {
    return (
      <PageShell title="Order confirmation">
        <EmptyState
          title="We can’t find that order"
          action={
            <Link href="/shop" className={buttonVariants()}>
              Shop the collection
            </Link>
          }
        >
          Open the link you were sent back to after paying, or sign in to see
          your orders.
        </EmptyState>
      </PageShell>
    );
  }

  const { order, mine, unchecked } = answer;

  async function pay() {
    setBusy(true);
    setMessage("");
    try {
      const result = await resumePayment(id, orderKey);
      if (result.ok) {
        pendingPayment.set({ orderId: id, key: orderKey });
        await openCashfree(result.session, result.mode);
        return;
      }
      setMessage(result.message ?? "");
    } catch {
      setMessage("Payment couldn’t be opened. Try again.");
    }
    setBusy(false);
  }

  async function cancel() {
    setBusy(true);
    setMessage("");
    try {
      const result = await cancelMyOrder(id, orderKey);
      setMessage(result.ok ? "" : result.message);
      await check();
    } catch {
      setMessage("That didn’t go through. Try again.");
    }
    setBusy(false);
  }

  const waiting = order.paymentStatus === "pending" && order.status === "processing";
  const paid = order.paymentStatus === "paid" && order.status !== "cancelled";
  const refund = order.paymentStatus === "refund_due" || order.paymentStatus === "refunded";

  const title = waiting
    ? "Waiting for your payment"
    : paid
      ? `Order ${order.id} is placed`
      : `Order ${order.id} is cancelled`;
  const lead = waiting
    ? unchecked
      ? "The payment service didn’t answer, so we don’t know yet. Check again before paying twice."
      : "We haven’t received it yet. If you have paid, check again in a moment. Your items are held for 30 minutes from when you ordered."
    : paid
      ? "Your payment is confirmed."
      : refund
        ? "We received a payment for it, so a refund is due."
        : "It wasn’t paid, so nothing was charged. Your cart is as you left it.";

  const link = (variant: "default" | "secondary") =>
    buttonVariants({ variant, className: "max-sm:w-full" });

  return (
    <PageShell title={title} lead={lead} className="grid gap-12">
      <div className="grid gap-3">
        <div className="flex flex-wrap gap-3">
          {waiting ? (
            <>
              <Button onClick={pay} disabled={busy} className="max-sm:w-full">
                Pay now
              </Button>
              <Button
                variant="secondary"
                disabled={busy}
                onClick={() => check()}
                className="max-sm:w-full"
              >
                Check again
              </Button>
              <Button
                variant="destructive"
                disabled={busy}
                onClick={cancel}
                className="max-sm:w-full"
              >
                Cancel order
              </Button>
            </>
          ) : paid ? (
            <>
              <Link
                href={mine ? `/account/orders/${order.id}` : "/shop"}
                className={link("default")}
              >
                {mine ? "View your order" : "Continue shopping"}
              </Link>
              {mine ? (
                <Link href="/shop" className={link("secondary")}>
                  Continue shopping
                </Link>
              ) : null}
            </>
          ) : (
            <Link href="/cart" className={link("default")}>
              Back to your cart
            </Link>
          )}
        </div>
        <p role="status" className="text-small empty:hidden">
          {message}
        </p>
        {paid && !mine ? (
          <p className="text-small">
            Keep this page’s address: it is the way back to a guest order.
          </p>
        ) : null}
      </div>
      <OrderDetailBody order={order} />
    </PageShell>
  );
}
