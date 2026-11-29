import type { Metadata } from "next";
import { Suspense } from "react";
import { Confirmation } from "@/components/checkout/confirmation";
import { PageLoading } from "@/components/store/page-shell";

export const metadata: Metadata = {
  title: "Order confirmation",
  robots: { index: false },
};

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<PageLoading label="Loading your order" />}>
      <Confirmation />
    </Suspense>
  );
}
