import Image from "next/image";
import Link from "next/link";
import { EmptyState } from "@/components/store/empty-state";
import { OrderStatusBadge } from "@/components/store/order-status";
import { buttonVariants } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { formatDate, type Order } from "@/lib/orders";

export function OrderList({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return (
      <EmptyState
        title="No orders yet"
        action={
          <Link href="/shop" className={buttonVariants()}>
            Shop the collection
          </Link>
        }
      >
        Your orders will be listed here.
      </EmptyState>
    );
  }
  return (
    <ul className="grid gap-4">
      {orders.map((order) => {
        const count = order.items.reduce((sum, item) => sum + item.quantity, 0);
        return (
          <li key={order.id}>
            <Link
              href={`/account/orders/${order.id}`}
              className="group grid gap-4 rounded-2xl border border-border-strong p-4 transition-[border-color,translate] duration-150 ease-ui hover:border-foreground/40 pointer-fine:hover:-translate-y-0.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-6"
            >
              <span className="grid gap-2">
                <span className="flex flex-wrap items-center gap-3">
                  <span className="font-medium underline decoration-transparent underline-offset-4 group-hover:decoration-current">
                    Order {order.id}
                  </span>
                  <OrderStatusBadge
                    status={order.status}
                    payment={order.paymentStatus}
                  />
                </span>
                <span className="text-small text-muted-foreground">
                  {formatDate(order.placedAt)}. {count}{" "}
                  {count === 1 ? "item" : "items"},{" "}
                  <span className="tabular-nums">
                    {formatMoney(order.total)}
                  </span>
                </span>
              </span>
              <span className="flex gap-2">
                {order.items.slice(0, 3).map((item) => (
                  <span
                    key={item.id}
                    className="relative block aspect-square w-16 overflow-hidden rounded-lg bg-surface"
                  >
                    <Image
                      src={item.image.src}
                      alt={item.name}
                      fill
                      sizes="160px"
                      className="object-cover"
                    />
                  </span>
                ))}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
