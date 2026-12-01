import Link from "next/link";
import { OrderStatusBadge } from "@/components/store/order-status";
import { formatDay } from "@/lib/admin/format";
import type { AdminOrder } from "@/lib/admin/types";
import { formatMoney } from "@/lib/money";
import { Cell, DataTable, Row, rowLinkClass } from "./table";

export function OrderTable({
  orders,
  label,
}: {
  orders: AdminOrder[];
  label: string;
}) {
  return (
    <DataTable
      label={label}
      columns={[
        { label: "Order" },
        { label: "Customer" },
        { label: "Placed" },
        { label: "Status" },
        { label: "Total", numeric: true },
      ]}
    >
      {orders.map((order) => (
        <Row key={order.id}>
          <Cell className="whitespace-nowrap">
            <Link href={`/admin/orders/${order.id}`} className={rowLinkClass}>
              {order.id}
            </Link>
          </Cell>
          <Cell className="whitespace-nowrap">{order.customer.name}</Cell>
          <Cell className="whitespace-nowrap">{formatDay(order.placedAt)}</Cell>
          <Cell>
            <OrderStatusBadge
              status={order.status}
              payment={order.paymentStatus}
            />
          </Cell>
          <Cell numeric>{formatMoney(order.total)}</Cell>
        </Row>
      ))}
    </DataTable>
  );
}
