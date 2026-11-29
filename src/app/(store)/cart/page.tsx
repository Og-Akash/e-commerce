import type { Metadata } from "next";
import { CartView } from "@/components/shop/cart-view";
import { PageShell } from "@/components/store/page-shell";

export const metadata: Metadata = { title: "Your cart" };

export default function CartPage() {
  return (
    <PageShell title="Your cart">
      <CartView />
    </PageShell>
  );
}
