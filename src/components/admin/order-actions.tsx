"use client";

import {
  cancelOrder,
  checkPayment,
  deliverOrder,
  markRefunded,
  shipOrder,
} from "@/app/admin/actions/orders";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import type { OrderStatus, PaymentStatus } from "@/lib/admin/types";
import { ConfirmButton, FormStatus } from "./form-parts";
import { useServerForm } from "./use-server-form";

/** The next steps an order allows. The server checks each one again. */
export function OrderActions({
  id,
  status,
  payment,
  couriers,
}: {
  id: string;
  status: OrderStatus;
  payment: PaymentStatus;
  /** Active couriers that offer this order's delivery method. */
  couriers: { id: string; name: string }[];
}) {
  const { formRef, statusRef, result, pending, run, submit } = useServerForm();
  const errors = result?.errors ?? {};
  const cancel = (
    <ConfirmButton
      label="Cancel order"
      title="Cancel this order?"
      description={`Order ${id} will be cancelled and its stock put back. This can’t be undone.${
        payment === "paid"
          ? " The money isn’t returned from here: refund it in Cashfree’s dashboard."
          : ""
      }`}
      keepLabel="Keep order"
      disabled={pending}
      onConfirm={() => run(() => cancelOrder(id))}
    />
  );

  return (
    <div className="grid gap-4">
      <form
        ref={formRef}
        method="post"
        noValidate
        onSubmit={submit((data) => shipOrder(id, data))}
        className="grid gap-4 empty:hidden"
      >
        {status !== "processing" || payment !== "paid" ? null : couriers.length ===
          0 ? (
          <p>
            No active courier offers this delivery method. Add or activate one to
            ship this order.
          </p>
        ) : (
          <>
            <SelectField
              label="Courier"
              name="courierId"
              defaultValue=""
              error={errors.courierId}
            >
              <option value="">Choose a courier</option>
              {couriers.map((courier) => (
                <option key={courier.id} value={courier.id}>
                  {courier.name}
                </option>
              ))}
            </SelectField>
            <TextField
              label="Tracking number"
              name="trackingNumber"
              autoComplete="off"
              error={errors.trackingNumber}
            />
            <Button type="submit" size="lg" disabled={pending}>
              Mark as shipped
            </Button>
          </>
        )}
      </form>
      {status === "processing" && payment === "pending" ? (
        <div className="grid justify-items-start gap-3">
          <p>
            Waiting for payment. It can be shipped once Cashfree confirms the
            money.
          </p>
          <Button
            variant="secondary"
            disabled={pending}
            onClick={() => run(() => checkPayment(id))}
          >
            Check payment
          </Button>
        </div>
      ) : null}
      <FormStatus result={result} ref={statusRef} />
      {status === "processing" ? <div>{cancel}</div> : null}
      {payment === "refund_due" ? (
        <div className="grid justify-items-start gap-3">
          <p>
            Refund the payment in Cashfree’s dashboard, then record it here.
          </p>
          <ConfirmButton
            label="Mark as refunded"
            variant="default"
            title="Has the money been refunded?"
            description={`This only records it. Nothing is sent to Cashfree for order ${id}.`}
            keepLabel="Not yet"
            disabled={pending}
            onConfirm={() => run(() => markRefunded(id))}
          />
        </div>
      ) : null}
      {status === "shipped" ? (
        <div>
          <ConfirmButton
            label="Mark as delivered"
            variant="default"
            title="Mark as delivered?"
            description={`Order ${id} will be recorded as delivered. This can’t be undone.`}
            keepLabel="Not yet"
            disabled={pending}
            onConfirm={() => run(() => deliverOrder(id))}
          />
        </div>
      ) : null}
      {status === "delivered" ||
      (status === "cancelled" && payment !== "refund_due") ? (
        <p className="text-muted-foreground">
          This order is {status}. There is nothing left to do.
        </p>
      ) : null}
    </div>
  );
}
