import type { Metadata } from "next";
import { Checkout } from "@/components/checkout/checkout-form";
import { PageShell } from "@/components/store/page-shell";
import { cashfreeMode } from "@/lib/server/cashfree";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <PageShell title="Checkout">
      <Checkout payments={cashfreeMode()} />
    </PageShell>
  );
}
