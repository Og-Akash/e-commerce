import type { Metadata } from "next";
import { BarList } from "@/components/admin/bar-list";
import { FilterTabs, param } from "@/components/admin/filters";
import { AdminHeader, Panel, StatRow, StatTile } from "@/components/admin/layout-parts";
import { RevenueChart } from "@/components/admin/revenue-chart";
import {
  findRange,
  ordersBetween,
  periods,
  reportTime,
  ranges,
  revenueSeries,
  salesByCategory,
  salesByProduct,
  wasPaid,
  totals,
} from "@/lib/admin/analytics";
import { plural } from "@/lib/admin/format";
import {
  listCategories,
  listOrders,
  listProducts,
} from "@/lib/admin/repository";
import { formatMoney } from "@/lib/money";

export const metadata: Metadata = { title: "Analytics" };

/** "12% more than the 30 days before". Said in words, not shown by colour. */
function change(now: number, before: number, span: string) {
  if (before === 0) return `Nothing in the ${span} before`;
  const percent = Math.round(((now - before) / before) * 100);
  if (percent === 0) return `Level with the ${span} before`;
  return `${Math.abs(percent)}% ${percent > 0 ? "more" : "less"} than the ${span} before`;
}

const statusLabels = {
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
} as const;

export default async function AnalyticsPage({
  searchParams,
}: PageProps<"/admin/analytics">) {
  const range = findRange(param((await searchParams).range));
  const [orders, products, categories] = await Promise.all([
    listOrders(),
    listProducts(),
    listCategories(),
  ]);
  const now = reportTime();
  const { start, end, previousStart } = periods(range.days, now);
  const current = ordersBetween(orders, start, end);
  const sums = totals(current);
  const before = totals(ordersBetween(orders, previousStart, start));

  const asBars = (sales: ReturnType<typeof salesByProduct>) =>
    sales.map((sale) => ({
      id: sale.id,
      label: sale.name,
      value: sale.revenue,
      text: `${formatMoney(sale.revenue)}, ${plural(sale.units, "unit")}`,
    }));

  const statuses = Object.entries(statusLabels).map(([status, label]) => {
    const count = current.filter(
      (order) => wasPaid(order) && order.status === status,
    ).length;
    return { id: status, label, value: count, text: plural(count, "order") };
  });

  const couriers = new Map<string, { label: string; value: number }>();
  for (const { shipment } of current) {
    if (!shipment) continue;
    const found = couriers.get(shipment.courierId);
    couriers.set(shipment.courierId, {
      label: shipment.courierName,
      value: (found?.value ?? 0) + 1,
    });
  }
  const shipments = [...couriers]
    .map(([id, c]) => ({ id, ...c, text: plural(c.value, "shipment") }))
    .sort((a, b) => b.value - a.value);

  const empty = <p>No sales in this period.</p>;

  return (
    <>
      <AdminHeader
        title="Analytics"
        lead="Revenue includes delivery and leaves out cancelled orders. Days are in UTC, and today is not over."
      />
      <FilterTabs
        label="Period"
        options={ranges.map((option) => ({
          label: `Last ${option.label}`,
          href: `/admin/analytics?range=${option.id}`,
          current: option.id === range.id,
        }))}
      />
      <StatRow>
        <StatTile
          label="Revenue"
          value={formatMoney(sums.revenue)}
          note={change(sums.revenue, before.revenue, range.label)}
        />
        <StatTile
          label="Orders"
          value={sums.orders}
          note={change(sums.orders, before.orders, range.label)}
        />
        <StatTile
          label="Average order"
          value={formatMoney(sums.average)}
          note={change(sums.average, before.average, range.label)}
        />
        <StatTile
          label="Cancelled orders"
          value={sums.cancelled}
          note={`${before.cancelled} in the ${range.label} before`}
        />
      </StatRow>
      <Panel title={range.bucket === 1 ? "Revenue by day" : "Revenue by week"}>
        <RevenueChart key={range.id} data={revenueSeries(orders, range, now)} />
      </Panel>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <Panel title="Item sales by product">
          {sums.orders ? <BarList items={asBars(salesByProduct(current))} /> : empty}
        </Panel>
        <div className="grid content-start gap-6">
          <Panel title="Item sales by category">
            {sums.orders ? (
              <BarList
                items={asBars(salesByCategory(current, products, categories))}
              />
            ) : (
              empty
            )}
          </Panel>
          <Panel title="Orders by status">
            <BarList items={statuses} />
          </Panel>
          <Panel title="Shipments by courier">
            {shipments.length ? (
              <BarList items={shipments} />
            ) : (
              <p>No shipments for orders from this period.</p>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
