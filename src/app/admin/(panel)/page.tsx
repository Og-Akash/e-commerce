import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader, Panel, StatRow, StatTile } from "@/components/admin/layout-parts";
import { OrderTable } from "@/components/admin/order-table";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { rowLinkClass } from "@/components/admin/table";
import { buttonVariants } from "@/components/ui/button";
import {
  findRange,
  ordersBetween,
  periods,
  reportTime,
  revenueSeries,
  totals,
} from "@/lib/admin/analytics";
import { plural } from "@/lib/admin/format";
import { listOrders, listProducts } from "@/lib/admin/repository";
import { LOW_STOCK } from "@/lib/admin/types";
import { formatMoney } from "@/lib/money";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const [orders, products] = await Promise.all([listOrders(), listProducts()]);
  const now = reportTime();
  const range = findRange("30d");
  const { start, end } = periods(range.days, now);
  const recent = totals(ordersBetween(orders, start, end));
  const waiting = orders.filter(
    (order) => order.status === "processing" && order.paymentStatus === "paid",
  );
  const low = products
    .filter((product) => product.stock <= LOW_STOCK)
    .sort((a, b) => a.stock - b.stock);

  return (
    <>
      <AdminHeader title="Overview" lead="Sales and the work that is waiting." />
      <StatRow>
        <StatTile
          label="Revenue, last 30 days"
          value={formatMoney(recent.revenue)}
        />
        <StatTile label="Orders, last 30 days" value={recent.orders} />
        <StatTile label="Waiting to ship" value={waiting.length} />
        <StatTile
          label="Low or out of stock"
          value={low.length}
          note={`${LOW_STOCK} units or fewer`}
        />
      </StatRow>
      <Panel
        title="Revenue, last 30 days"
        action={
          <Link
            href="/admin/analytics"
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            Open analytics
          </Link>
        }
      >
        <RevenueChart data={revenueSeries(orders, range, now)} />
      </Panel>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel
          title="Latest orders"
          action={
            <Link
              href="/admin/orders"
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              See all orders
            </Link>
          }
        >
          {orders.length ? (
            <OrderTable label="Latest orders" orders={orders.slice(0, 6)} />
          ) : (
            <p>No orders yet.</p>
          )}
        </Panel>
        <Panel title="Stock to check">
          {low.length ? (
            <ul className="grid">
              {low.map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-4 border-b py-1 last:border-0"
                >
                  <Link
                    href={`/admin/products/${product.id}`}
                    className={rowLinkClass}
                  >
                    {product.name}
                  </Link>
                  <span className="shrink-0 text-small">
                    {product.stock === 0
                      ? "Sold out"
                      : `${plural(product.stock, "unit")} left`}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>Every product has more than {LOW_STOCK} units.</p>
          )}
        </Panel>
      </div>
    </>
  );
}
