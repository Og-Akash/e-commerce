"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useState } from "react";
import { cancelMyOrder } from "@/app/actions/checkout";
import { OrderDetailBody } from "@/components/checkout/order-summary-detail";
import { useCartUI } from "@/components/shell/cart-provider";
import { useStoreData } from "@/components/shell/store-data";
import { EmptyState } from "@/components/store/empty-state";
import { Modal } from "@/components/store/modal";
import { OrderStatusBadge } from "@/components/store/order-status";
import { Breadcrumbs } from "@/components/store/page-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { addToCart } from "@/lib/cart";
import { formatDate, type Order } from "@/lib/orders";
import { cn } from "@/lib/utils";
import { WithUser } from "./account-gate";

type Props = {
  /** Undefined when there is no such order on this account. */
  order: Order | undefined;
  /** Where an unpaid order is paid or dropped. */
  paymentHref?: string;
};

export const OrderDetail = (props: Props) => (
  <WithUser>
    {() => <Content key={props.order?.id ?? "missing"} {...props} />}
  </WithUser>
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

function Content({ order, paymentHref }: Props) {
  const { openCart } = useCartUI();
  const { products } = useStoreData();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  useLayoutEffect(
    () => () => {
      setConfirming(false);
      setMessage("");
      setPending(false);
    },
    [],
  );

  // someone else's order looks exactly like a missing one
  if (!order) {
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
          <OrderStatusBadge
            status={order.status}
            payment={order.paymentStatus}
          />
          Placed on {formatDate(order.placedAt)}
        </p>
      </div>
      {order.paymentStatus === "paid" ? (
        <Progress status={order.status} />
      ) : null}
      <div className="flex flex-wrap gap-3">
        {paymentHref ? (
          <Link href={paymentHref} className={buttonVariants()}>
            Finish paying
          </Link>
        ) : (
          <Button onClick={buyAgain}>Buy these again</Button>
        )}
        {order.status === "processing" ? (
          <Button
            variant="destructive"
            disabled={pending}
            onClick={() => setConfirming(true)}
          >
            Cancel order
          </Button>
        ) : null}
      </div>
      <p role="status" className="text-small empty:hidden">
        {message}
      </p>
      {order.shipment ? (
        <p>
          Sent with {order.shipment.courierName}, tracking number{" "}
          {order.shipment.trackingNumber}.{" "}
          {order.shipment.trackingUrl.startsWith("https://") ? (
            <a
              href={order.shipment.trackingUrl}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
            >
              Track it (opens in a new tab)
            </a>
          ) : null}
        </p>
      ) : null}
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
          onClick={async () => {
            setConfirming(false);
            setPending(true);
            setMessage("");
            try {
              setMessage((await cancelMyOrder(order.id)).message);
            } catch {
              setMessage("That didn’t go through. Try again.");
            }
            setPending(false);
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
