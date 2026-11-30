import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminHeader, Panel } from "@/components/admin/layout-parts";
import { OrderActions } from "@/components/admin/order-actions";
import { OrderItems } from "@/components/store/order-items";
import { OrderStatusBadge } from "@/components/store/order-status";
import { OrderSummary } from "@/components/store/order-summary";
import { SpecList } from "@/components/store/spec-list";
import { formatDayTime } from "@/lib/admin/format";
import {
  getDeliverySettings,
  getOrder,
  listCouriers,
} from "@/lib/admin/repository";

export const metadata: Metadata = { title: "Order" };

const events = {
  processing: "Order placed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default async function OrderPage({
  params,
}: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  const [order, couriers, delivery] = await Promise.all([
    getOrder(id),
    listCouriers(),
    getDeliverySettings(),
  ]);
  if (!order) notFound();

  const { address, shipment } = order;
  const method = delivery.methods.find((m) => m.id === order.deliveryMethod)!;

  return (
    <>
      <AdminHeader
        title={`Order ${order.id}`}
        crumbs={[{ label: "Orders", href: "/admin/orders" }]}
        lead={`Placed on ${formatDayTime(order.placedAt)}`}
        action={
          <OrderStatusBadge
            status={order.status}
            payment={order.paymentStatus}
          />
        }
      />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="grid gap-6">
          <Panel title="Items">
            <OrderItems items={order.items} />
            <OrderSummary subtotal={order.subtotal} shipping={order.shipping} />
          </Panel>
          <Panel title="Customer and delivery">
            <SpecList
              items={[
                { term: "Name", value: order.customer.name },
                { term: "Email", value: order.customer.email },
                { term: "Mobile", value: order.customer.phone || "None" },
                {
                  term: "Address",
                  value: [
                    address.name,
                    address.line1,
                    address.line2,
                    `${address.city}, ${address.region} ${address.postcode}`,
                    address.country,
                  ]
                    .filter(Boolean)
                    .join(", "),
                },
                { term: "Delivery", value: method.name },
                { term: "Payment", value: order.payment },
                ...(order.paymentRef
                  ? [{ term: "Cashfree payment ID", value: order.paymentRef }]
                  : []),
              ]}
            />
          </Panel>
        </div>
        <div className="grid gap-6">
          <Panel title="Next step">
            {/* keyed so a message from one order never shows on another */}
            <OrderActions
              key={order.id}
              id={order.id}
              status={order.status}
              payment={order.paymentStatus}
              couriers={couriers
                .filter(
                  (c) => c.active && c.methods.includes(order.deliveryMethod),
                )
                .map(({ id, name }) => ({ id, name }))}
            />
          </Panel>
          {shipment ? (
            <Panel title="Shipment">
              <SpecList
                items={[
                  { term: "Courier", value: shipment.courierName },
                  { term: "Tracking number", value: shipment.trackingNumber },
                ]}
              />
              {shipment.trackingUrl.startsWith("https://") ? (
                <a
                  href={shipment.trackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-11 w-fit items-center underline underline-offset-4"
                >
                  Track shipment (opens in a new tab)
                </a>
              ) : null}
            </Panel>
          ) : null}
          <Panel title="History">
            <ol className="grid gap-3">
              {order.history.map((event) => (
                <li key={event.status} className="grid">
                  <span className="font-medium">{events[event.status]}</span>
                  <span className="text-small text-muted-foreground">
                    {formatDayTime(event.at)}
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}
