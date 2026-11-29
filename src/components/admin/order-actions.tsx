"use client";

import { cancelOrder, deliverOrder, shipOrder } from "@/app/admin/actions/orders";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import type { OrderStatus } from "@/lib/admin/types";
import { ConfirmButton, FormStatus } from "./form-parts";
import { useServerForm } from "./use-server-form";

/** The next steps an order allows. The server checks each one again. */
export function OrderActions({
  id,
  status,
  couriers,
}: {
  id: string;
  status: OrderStatus;
  /** Active couriers that offer this order's delivery method. */
  couriers: { id: string; name: string }[];
}) {
  const { formRef, statusRef, result, pending, run, submit } = useServerForm();
  const errors = result?.errors ?? {};
  const cancel = (
    <ConfirmButton
      label="Cancel order"
      title="Cancel this order?"
      description={`Order ${id} will be cancelled. This can’t be undone. No payment is refunded from here.`}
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
        {status !== "processing" ? null : couriers.length === 0 ? (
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
      <FormStatus result={result} ref={statusRef} />
      {status === "processing" ? <div>{cancel}</div> : null}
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
      {status === "delivered" || status === "cancelled" ? (
        <p className="text-muted-foreground">
          This order is {status}. There is nothing left to do.
        </p>
      ) : null}
    </div>
  );
}
