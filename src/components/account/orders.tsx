"use client";

import type { User } from "@/lib/auth";
import { useOrders } from "@/lib/orders";
import { WithUser } from "./account-gate";
import { OrderList } from "./order-list";

export const Orders = () => (
  <WithUser>{(user) => <Content user={user} />}</WithUser>
);

function Content({ user }: { user: User }) {
  return (
    <div className="grid gap-8">
      <h1 className="text-h2">Your orders</h1>
      <OrderList orders={useOrders(user.email)} />
    </div>
  );
}
