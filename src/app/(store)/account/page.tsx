import type { Metadata } from "next";
import { Suspense } from "react";
import { Overview } from "@/components/account/overview";
import { PageLoading } from "@/components/store/page-shell";
import { myOrders } from "@/lib/server/orders";

export const metadata: Metadata = { title: "Your account" };

async function WithOrders() {
  return <Overview orders={await myOrders()} />;
}

export default function Page() {
  return (
    <Suspense fallback={<PageLoading label="Loading your account" />}>
      <WithOrders />
    </Suspense>
  );
}
