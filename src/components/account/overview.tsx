"use client";

import Link from "next/link";
import { AddressBlock } from "@/components/checkout/address-fields";
import { buttonVariants } from "@/components/ui/button";
import { useAddresses, type User } from "@/lib/auth";
import type { Order } from "@/lib/orders";
import { WithUser } from "./account-gate";
import { OrderList } from "./order-list";

export const Overview = ({ orders }: { orders: Order[] }) => (
  <WithUser>{(user) => <Content user={user} orders={orders} />}</WithUser>
);

function Content({ user, orders }: { user: User; orders: Order[] }) {
  const address = useAddresses(user.email)[0];
  return (
    <div className="grid gap-12">
      <h1 className="text-h2">Hello, {user.name}</h1>
      <section className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-h3">Recent orders</h2>
          {orders.length > 0 ? (
            <Link
              href="/account/orders"
              className={buttonVariants({ variant: "link" })}
            >
              See all orders
            </Link>
          ) : null}
        </div>
        <OrderList orders={orders.slice(0, 2)} />
      </section>
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
        <section className="grid content-start justify-items-start gap-4 rounded-2xl bg-surface p-6">
          <h2 className="text-title font-medium">Default address</h2>
          {address ? (
            <AddressBlock address={address} />
          ) : (
            <p>No address is saved yet.</p>
          )}
          <Link
            href="/account/addresses"
            className={buttonVariants({ variant: "secondary" })}
          >
            Manage addresses
          </Link>
        </section>
        <section className="grid content-start justify-items-start gap-4 rounded-2xl bg-surface p-6">
          <h2 className="text-title font-medium">Profile</h2>
          <p className="break-all">
            {user.name}
            <br />
            {user.email}
          </p>
          <Link
            href="/account/details"
            className={buttonVariants({ variant: "secondary" })}
          >
            Edit profile
          </Link>
        </section>
      </div>
    </div>
  );
}
