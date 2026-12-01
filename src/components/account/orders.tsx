"use client";

import type { Order } from "@/lib/orders";
import { WithUser } from "./account-gate";
import { OrderList } from "./order-list";

export const Orders = ({ orders }: { orders: Order[] }) => (
  <WithUser>
    {() => (
      <div className="grid gap-8">
        <h1 className="text-h2">Your orders</h1>
        <OrderList orders={orders} />
      </div>
    )}
  </WithUser>
);
