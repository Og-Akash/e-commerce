import type { Metadata } from "next";
import { Prose } from "@/components/info/prose";
import { PageShell } from "@/components/store/page-shell";

export const metadata: Metadata = { title: "Questions" };

export default function FaqPage() {
  return (
    <PageShell title="Questions">
      <Prose
        sections={[
          {
            title: "Do I need an account to order?",
            text: "No. You can check out as a guest with your email address. An account keeps your orders and addresses in one place.",
          },
          {
            title: "Which ways can I pay?",
            text: "UPI, card, net banking or wallet, on Cashfree’s payment page. Card and bank details are never typed on this site.",
          },
          {
            title: "Where are my orders?",
            text: "Sign in and open Orders in your account. Orders placed as a guest aren’t added to an account later; keep the address of the confirmation page.",
          },
          {
            title: "Can I cancel an order?",
            text: "Yes, while it is processing. Open the order in your account and choose Cancel order. If you had paid, the money is refunded to the way you paid.",
          },
        ]}
      />
    </PageShell>
  );
}
