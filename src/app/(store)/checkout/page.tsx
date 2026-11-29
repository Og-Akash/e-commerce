import type { Metadata } from "next";
import { Checkout } from "@/components/checkout/checkout-form";
import { PageShell } from "@/components/store/page-shell";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <PageShell title="Checkout">
      <Checkout />
    </PageShell>
  );
}
