import type { Metadata } from "next";
import { Suspense } from "react";
import { Orders } from "@/components/account/orders";
import { PageLoading } from "@/components/store/page-shell";
import { myOrders } from "@/lib/server/orders";

export const metadata: Metadata = { title: "Your orders" };

async function List() {
  return <Orders orders={await myOrders()} />;
}

export default function Page() {
  return (
    <Suspense fallback={<PageLoading label="Loading your orders" />}>
      <List />
    </Suspense>
  );
}
