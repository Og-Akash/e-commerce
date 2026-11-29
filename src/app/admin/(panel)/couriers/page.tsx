import type { Metadata } from "next";
import Link from "next/link";
import { Notice, param } from "@/components/admin/filters";
import { AdminHeader } from "@/components/admin/layout-parts";
import { Cell, DataTable, Row, rowLinkClass } from "@/components/admin/table";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { listCouriers, listOrders } from "@/lib/admin/repository";

export const metadata: Metadata = { title: "Couriers" };

const methodNames = { standard: "Standard", express: "Express" };

export default async function CouriersPage({
  searchParams,
}: PageProps<"/admin/couriers">) {
  const notice = param((await searchParams).notice);
  const [couriers, orders] = await Promise.all([listCouriers(), listOrders()]);
  return (
    <>
      <AdminHeader
        title="Couriers"
        lead="Who carries orders. Only active couriers can be chosen when shipping."
        action={
          <Link href="/admin/couriers/new" className={buttonVariants()}>
            Add courier
          </Link>
        }
      />
      <Notice notice={notice} noun="Courier" />
      {couriers.length ? (
        <DataTable
          label="Couriers"
          columns={[
            { label: "Courier" },
            { label: "Delivery methods" },
            { label: "Status" },
            { label: "In transit", numeric: true },
            { label: "All shipments", numeric: true },
          ]}
        >
          {couriers.map((courier) => {
            const carried = orders.filter(
              (order) => order.shipment?.courierId === courier.id,
            );
            return (
              <Row key={courier.id}>
                <Cell className="whitespace-nowrap">
                  <Link
                    href={`/admin/couriers/${courier.id}`}
                    className={rowLinkClass}
                  >
                    {courier.name}
                  </Link>
                </Cell>
                <Cell>
                  {courier.methods.map((m) => methodNames[m]).join(", ")}
                </Cell>
                <Cell>
                  <Badge variant={courier.active ? "default" : "outline"}>
                    {courier.active ? "Active" : "Inactive"}
                  </Badge>
                </Cell>
                <Cell numeric>
                  {carried.filter((order) => order.status === "shipped").length}
                </Cell>
                <Cell numeric>{carried.length}</Cell>
              </Row>
            );
          })}
        </DataTable>
      ) : (
        <p>No couriers yet. Add one before you ship an order.</p>
      )}
    </>
  );
}
