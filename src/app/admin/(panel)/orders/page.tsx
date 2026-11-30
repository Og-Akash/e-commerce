import type { Metadata } from "next";
import {
  FilterTabs,
  paginate,
  Pagination,
  param,
  SearchForm,
  withParams,
} from "@/components/admin/filters";
import { AdminHeader } from "@/components/admin/layout-parts";
import { OrderTable } from "@/components/admin/order-table";
import { listOrders } from "@/lib/admin/repository";

export const metadata: Metadata = { title: "Orders" };

const statuses = [
  ["", "All"],
  ["processing", "Processing"],
  ["shipped", "Shipped"],
  ["delivered", "Delivered"],
  ["cancelled", "Cancelled"],
] as const;

export default async function OrdersPage({
  searchParams,
}: PageProps<"/admin/orders">) {
  const search = await searchParams;
  const q = param(search.q).trim();
  const status = param(search.status);
  const orders = await listOrders();

  const needle = q.toLowerCase();
  const found = orders.filter((order) =>
    `${order.id} ${order.customer.name} ${order.customer.email} ${order.shipment?.trackingNumber ?? ""}`
      .toLowerCase()
      .includes(needle),
  );
  const filtered = status
    ? found.filter((order) => order.status === status)
    : found;
  const { rows, ...page } = paginate(filtered, param(search.page));

  return (
    <>
      <AdminHeader title="Orders" lead="Newest first." />
      <SearchForm
        path="/admin/orders"
        query={q}
        label="Order, customer or tracking number"
        keep={{ status }}
      />
      <FilterTabs
        label="Order status"
        options={statuses.map(([id, label]) => ({
          label,
          href: withParams("/admin/orders", { q, status: id }),
          current: status === id,
          count: id
            ? found.filter((order) => order.status === id).length
            : found.length,
        }))}
      />
      {rows.length ? (
        <OrderTable label="Orders" orders={rows} />
      ) : (
        <p className="max-w-[62ch]">
          {orders.length
            ? "No orders match these filters."
            : "No orders yet. The store’s checkout doesn’t save orders to the database yet."}
        </p>
      )}
      <Pagination
        {...page}
        noun={page.total === 1 ? "order" : "orders"}
        hrefFor={(number) =>
          withParams("/admin/orders", { q, status, page: number })
        }
      />
    </>
  );
}
