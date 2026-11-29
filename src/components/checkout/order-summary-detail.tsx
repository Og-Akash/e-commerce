import { OrderItems } from "@/components/store/order-items";
import { OrderSummary } from "@/components/store/order-summary";
import type { Order } from "@/lib/orders";
import { AddressBlock } from "./address-fields";

/** A placed order: what was bought, where it goes and how it was paid. */
export function OrderDetailBody({ order }: { order: Order }) {
  return (
    <div className="grid items-start gap-12 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:gap-6">
      <div className="grid gap-12 xl:pr-6">
        <OrderItems items={order.items} />
        <dl className="grid gap-8 sm:grid-cols-3">
          <div className="grid content-start gap-2">
            <dt className="font-medium">Delivery address</dt>
            <dd>
              <AddressBlock address={order.address} />
            </dd>
          </div>
          <div className="grid content-start gap-2">
            <dt className="font-medium">Delivery method</dt>
            <dd>{order.deliveryMethod}</dd>
          </div>
          <div className="grid content-start gap-2">
            <dt className="font-medium">Payment</dt>
            <dd>{order.payment}</dd>
          </div>
        </dl>
      </div>
      <OrderSummary subtotal={order.subtotal} shipping={order.shipping} />
    </div>
  );
}
