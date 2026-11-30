"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { OrderDetailBody } from "@/components/checkout/order-summary-detail";
import { useCartUI } from "@/components/shell/cart-provider";
import { useStoreData } from "@/components/shell/store-data";
import { EmptyState } from "@/components/store/empty-state";
import { Modal } from "@/components/store/modal";
import { OrderStatusBadge } from "@/components/store/order-status";
import { Breadcrumbs } from "@/components/store/page-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import type { User } from "@/lib/auth";
import { addToCart } from "@/lib/cart";
import { cancelOrder, formatDate, useOrder, type Order } from "@/lib/orders";
import { cn } from "@/lib/utils";
import { WithUser } from "./account-gate";

export const OrderDetail = ({ id }: { id: string }) => (
  <WithUser>{(user) => <Content id={id} user={user} />}</WithUser>
);

const steps = ["Order placed", "Shipped", "Delivered"];
const reached = { processing: 1, shipped: 2, delivered: 3, cancelled: 0 };

function Progress({ status }: { status: Order["status"] }) {
  if (status === "cancelled") return null;
  return (
    <ol aria-label="Order progress" className="grid grid-cols-3 gap-2">
      {steps.map((step, index) => {
        const done = index < reached[status];
        return (
          <li
            key={step}
            aria-current={index === reached[status] - 1 ? "step" : undefined}
            className={cn(
              "grid content-start gap-2 border-t-4 pt-3 text-small",
              done ? "border-foreground" : "border-border text-muted-foreground",
            )}
          >
            <span className="flex items-center gap-1">
              {done ? <Check aria-hidden className="size-4" /> : null}
              {step}
              <span className="sr-only">{done ? ", done" : ", not yet"}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Content({ id, user }: { id: string; user: User }) {
  const order = useOrder(id);
  const { openCart } = useCartUI();
  const { products } = useStoreData();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");

  useLayoutEffect(
    () => () => {
      setConfirming(false);
      setMessage("");
    },
    [],
  );

  // someone else's order looks exactly like a missing one
  if (!order || order.email !== user.email) {
    return (
      <EmptyState
        title="We can’t find that order"
        action={
          <Link
            href="/account/orders"
            className={buttonVariants({ variant: "secondary" })}
          >
            See your orders
          </Link>
        }
      />
    );
  }

  function buyAgain() {
    const available = order!.items.flatMap((item) => {
      const product = products.find((p) => p.id === item.id);
      return product && product.max > 0
        ? [{ product, quantity: item.quantity }]
        : [];
    });
    available.forEach((line) => addToCart(line.product, line.quantity));
    const skipped = order!.items.length - available.length;
    setMessage(
      skipped > 0
        ? `${skipped} sold out and left out of your cart.`
        : "",
    );
    if (available.length > 0) openCart();
  }

  return (
    <div className="grid gap-8">
      <div className="grid gap-3">
        <Breadcrumbs
          items={[{ label: "Orders", href: "/account/orders" }]}
          current={order.id}
        />
        <h1 className="text-h2">Order {order.id}</h1>
        <p className="flex flex-wrap items-center gap-3">
          <OrderStatusBadge status={order.status} />
          Placed on {formatDate(order.placedAt)}
        </p>
      </div>
      <Progress status={order.status} />
      <div className="flex flex-wrap gap-3">
        <Button onClick={buyAgain}>Buy these again</Button>
        {order.status === "processing" ? (
          <Button variant="destructive" onClick={() => setConfirming(true)}>
            Cancel order
          </Button>
        ) : null}
      </div>
      <p role="status" className="text-small empty:hidden">
        {message}
      </p>
      <OrderDetailBody order={order} />
      <Modal
        open={confirming}
        onOpenChange={setConfirming}
        title="Cancel this order?"
        description={`Order ${order.id} will be cancelled. This can’t be undone.`}
      >
        <Button
          variant="destructive"
          size="lg"
          onClick={() => {
            cancelOrder(order.id);
            setConfirming(false);
            setMessage("Your order is cancelled.");
          }}
        >
          Cancel order
        </Button>
        <Button variant="secondary" size="lg" onClick={() => setConfirming(false)}>
          Keep order
        </Button>
      </Modal>
    </div>
  );
}
