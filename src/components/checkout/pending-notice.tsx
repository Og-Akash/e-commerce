"use client";

import { Clock } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { buttonVariants } from "@/components/ui/button";
import { pendingPayment } from "@/lib/orders";

/**
 * The way back to an order that is waiting for payment. It matters when that
 * order holds the last of something, which then drops out of the cart.
 */
export function PendingNotice() {
  const waiting = pendingPayment.useValue();
  if (!waiting) return null;
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border-strong p-4">
      <Clock aria-hidden className="size-5 shrink-0" />
      <p className="min-w-48 flex-1">
        Order {waiting.orderId} is waiting for payment. Its items are held for
        you for a while.
      </p>
      <Link
        href={`/order-confirmation?order=${waiting.orderId}&key=${waiting.key}`}
        className={buttonVariants({ variant: "secondary" })}
      >
        View that order
      </Link>
    </div>
  );
}

/**
 * Back from Cashfree, a browser may bring the old page back exactly as it was
 * left. This runs `reset` when it does.
 */
export function useReturnFromBack(reset: () => void) {
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) reset();
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, [reset]);
}
