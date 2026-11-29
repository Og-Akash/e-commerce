"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { EmptyState } from "@/components/store/empty-state";
import { PageLoading, PageShell } from "@/components/store/page-shell";
import { buttonVariants } from "@/components/ui/button";
import { useUser } from "@/lib/auth";
import { useOrder } from "@/lib/orders";
import { useHydrated } from "@/lib/persisted";
import { OrderDetailBody } from "./order-summary-detail";

export function Confirmation() {
  const id = useSearchParams().get("order");
  const hydrated = useHydrated();
  const order = useOrder(id);
  const user = useUser();

  if (!hydrated) return <PageLoading label="Loading your order" />;

  if (!order) {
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
          Orders in this demo are saved only in the browser that placed them.
        </EmptyState>
      </PageShell>
    );
  }

  const mine = user?.email === order.email;
  return (
    <PageShell
      title={`Order ${order.id} is placed`}
      lead="This is a demo, so no money was taken, no email was sent and nothing will arrive."
      className="grid gap-12"
    >
      <div className="flex flex-wrap gap-3">
        <Link
          href={mine ? `/account/orders/${order.id}` : "/shop"}
          className={buttonVariants({ className: "max-sm:w-full" })}
        >
          {mine ? "View your order" : "Continue shopping"}
        </Link>
        {mine ? (
          <Link
            href="/shop"
            className={buttonVariants({
              variant: "secondary",
              className: "max-sm:w-full",
            })}
          >
            Continue shopping
          </Link>
        ) : !user ? (
          <Link
            href="/register?next=/account/orders"
            className={buttonVariants({
              variant: "secondary",
              className: "max-sm:w-full",
            })}
          >
            Create an account to see your orders
          </Link>
        ) : null}
      </div>
      <OrderDetailBody order={order} />
    </PageShell>
  );
}
