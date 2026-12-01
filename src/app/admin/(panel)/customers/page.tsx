import type { Metadata } from "next";
import Link from "next/link";
import {
  paginate,
  Pagination,
  param,
  SearchForm,
  withParams,
} from "@/components/admin/filters";
import { AdminHeader } from "@/components/admin/layout-parts";
import { Cell, DataTable, Row, rowLinkClass } from "@/components/admin/table";
import { customersFrom } from "@/lib/admin/analytics";
import { formatDay } from "@/lib/admin/format";
import { listOrders } from "@/lib/admin/repository";
import { formatMoney } from "@/lib/money";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage({
  searchParams,
}: PageProps<"/admin/customers">) {
  const search = await searchParams;
  const q = param(search.q).trim();
  const needle = q.toLowerCase();
  const customers = customersFrom(await listOrders()).filter((customer) =>
    `${customer.name} ${customer.email}`.toLowerCase().includes(needle),
  );
  const { rows, ...page } = paginate(customers, param(search.page));

  return (
    <>
      <AdminHeader
        title="Customers"
        lead="Everyone who has placed an order, highest spend first. Spend leaves out cancelled orders."
      />
      <SearchForm path="/admin/customers" query={q} label="Name or email" />
      {rows.length ? (
        <DataTable
          label="Customers"
          columns={[
            { label: "Customer" },
            { label: "Email" },
            { label: "Last order" },
            { label: "Orders", numeric: true },
            { label: "Spent", numeric: true },
          ]}
        >
          {rows.map((customer) => (
            <Row key={customer.email}>
              <Cell className="whitespace-nowrap">
                <Link
                  href={withParams("/admin/orders", { q: customer.email })}
                  className={rowLinkClass}
                >
                  {customer.name}
                </Link>
              </Cell>
              <Cell>{customer.email}</Cell>
              <Cell className="whitespace-nowrap">
                {formatDay(customer.last)}
              </Cell>
              <Cell numeric>{customer.orders}</Cell>
              <Cell numeric>{formatMoney(customer.spent)}</Cell>
            </Row>
          ))}
        </DataTable>
      ) : (
        <p>
          {q ? "No customers match this search." : "No customers yet."}
        </p>
      )}
      <Pagination
        {...page}
        noun={page.total === 1 ? "customer" : "customers"}
        hrefFor={(number) =>
          withParams("/admin/customers", { q, page: number })
        }
      />
    </>
  );
}
