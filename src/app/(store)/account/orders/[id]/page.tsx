import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetail } from "@/components/account/order-detail";

export const metadata: Metadata = { title: "Order details" };

export default function Page({ params }: PageProps<"/account/orders/[id]">) {
  // order ids exist only in the browser, so none is known at build time
  return (
    <Suspense>
      {params.then(({ id }) => (
        <OrderDetail id={id} />
      ))}
    </Suspense>
  );
}
