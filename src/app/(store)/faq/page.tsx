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
            text: "Card, PayPal, Apple Pay, Google Pay or cash on delivery. In this demo every payment is simulated and no money moves.",
          },
          {
            title: "Where are my orders?",
            text: "Sign in and open Orders in your account. This demo saves orders only in the browser that placed them.",
          },
          {
            title: "Can I cancel an order?",
            text: "Yes, while it is processing. Open the order in your account and choose Cancel order.",
          },
        ]}
      />
    </PageShell>
  );
}
