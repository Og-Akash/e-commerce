import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetail } from "@/components/account/order-detail";
import { PageLoading } from "@/components/store/page-shell";
import { myOrders, orderKey } from "@/lib/server/orders";

export const metadata: Metadata = { title: "Order details" };

async function Detail({
  params,
}: Pick<PageProps<"/account/orders/[id]">, "params">) {
  const { id } = await params;
  // looked up among the shopper's own, so no one else's can be opened
  const order = (await myOrders()).find((candidate) => candidate.id === id);
  const waiting =
    order?.paymentStatus === "pending" && order.status === "processing";
  return (
    <OrderDetail
      order={order}
      paymentHref={
        waiting
          ? `/order-confirmation?order=${order.id}&key=${orderKey(order.id)}`
          : undefined
      }
    />
  );
}

export default function Page({ params }: PageProps<"/account/orders/[id]">) {
  return (
    <Suspense fallback={<PageLoading label="Loading your order" />}>
      <Detail params={params} />
    </Suspense>
  );
}
