/**
 * Report sums over a list of orders. With a database these become grouped
 * queries. Revenue is the total, delivery included, of orders that are not
 * cancelled, counted on the day they were placed (UTC).
 */
import { formatShortDay } from "./format";
import type { AdminCategory, AdminOrder, AdminProduct } from "./types";

const DAY = 24 * 60 * 60 * 1000;

export const ranges = [
  { id: "7d", label: "7 days", days: 7, bucket: 1 },
  { id: "30d", label: "30 days", days: 30, bucket: 1 },
  { id: "12w", label: "12 weeks", days: 84, bucket: 7 },
] as const;

export type Range = (typeof ranges)[number];

export const findRange = (id: unknown): Range =>
  ranges.find((range) => range.id === id) ?? ranges[1];

/**
 * The moment a report is for. Read it after the data: by then the request has
 * read its cookie, so nothing is worked out at build time.
 */
export const reportTime = () => Date.now();

/** The last `days` calendar days, today included, and the same span before. */
export function periods(days: number, now: number) {
  const end = (Math.floor(now / DAY) + 1) * DAY;
  const start = end - days * DAY;
  return { start, end, previousStart: start - days * DAY };
}

export function ordersBetween(orders: AdminOrder[], from: number, to: number) {
  return orders.filter((order) => {
    const placed = Date.parse(order.placedAt);
    return placed >= from && placed < to;
  });
}

/** Orders whose money was taken, including those later refunded. */
export const wasPaid = (order: AdminOrder) =>
  order.paymentStatus !== "pending" && order.paymentStatus !== "failed";

/** Sales: paid and not cancelled. */
export const paid = (orders: AdminOrder[]) =>
  orders.filter((order) => wasPaid(order) && order.status !== "cancelled");

export function totals(orders: AdminOrder[]) {
  const sales = paid(orders);
  const revenue = sales.reduce((sum, order) => sum + order.total, 0);
  return {
    revenue,
    orders: sales.length,
    average: sales.length ? Math.round(revenue / sales.length) : 0,
    // an order that was never paid for isn't a cancelled sale
    cancelled: orders.filter(
      (order) => wasPaid(order) && order.status === "cancelled",
    ).length,
  };
}

export function revenueSeries(orders: AdminOrder[], range: Range, now: number) {
  const { start } = periods(range.days, now);
  return Array.from({ length: range.days / range.bucket }, (_, index) => {
    const from = start + index * range.bucket * DAY;
    const to = from + range.bucket * DAY;
    const { revenue, orders: count } = totals(ordersBetween(orders, from, to));
    return {
      label:
        range.bucket === 1
          ? formatShortDay(from)
          : `${formatShortDay(from)} to ${formatShortDay(to - DAY)}`,
      tick: formatShortDay(from),
      revenue,
      orders: count,
    };
  });
}

type Sales = { id: string; name: string; units: number; revenue: number };

function groupSales(
  orders: AdminOrder[],
  keyOf: (item: AdminOrder["items"][number]) => { id: string; name: string },
) {
  const groups = new Map<string, Sales>();
  for (const order of paid(orders)) {
    for (const item of order.items) {
      const key = keyOf(item);
      const group = groups.get(key.id) ?? { ...key, units: 0, revenue: 0 };
      group.units += item.quantity;
      group.revenue += item.unitPrice * item.quantity;
      groups.set(key.id, group);
    }
  }
  return [...groups.values()].sort((a, b) => b.revenue - a.revenue);
}

/** Item sales only: delivery charges belong to no product. */
export const salesByProduct = (orders: AdminOrder[]) =>
  groupSales(orders, (item) => ({ id: item.id, name: item.name }));

export function salesByCategory(
  orders: AdminOrder[],
  products: AdminProduct[],
  categories: AdminCategory[],
) {
  return groupSales(orders, (item) => {
    const product = products.find((p) => p.id === item.id);
    const category = categories.find((c) => c.id === product?.categoryId);
    return category ?? { id: "removed", name: "Removed products" };
  });
}

export function customersFrom(orders: AdminOrder[]) {
  const customers = new Map<
    string,
    { email: string; name: string; orders: number; spent: number; last: string }
  >();
  for (const order of orders.filter(wasPaid)) {
    const { email, name } = order.customer;
    const customer = customers.get(email) ?? {
      email,
      name,
      orders: 0,
      spent: 0,
      last: order.placedAt,
    };
    customer.orders += 1;
    if (order.status !== "cancelled") customer.spent += order.total;
    if (order.placedAt > customer.last) customer.last = order.placedAt;
    customers.set(email, customer);
  }
  return [...customers.values()].sort((a, b) => b.spent - a.spent);
}
