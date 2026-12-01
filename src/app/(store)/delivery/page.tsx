import type { Metadata } from "next";
import { Prose } from "@/components/info/prose";
import { PageShell } from "@/components/store/page-shell";
import { SpecList } from "@/components/store/spec-list";
import { delivery } from "@/data/store";
import { deliveryTerms } from "@/lib/delivery-terms";
import { formatMoney } from "@/lib/money";
import { getShipping } from "@/lib/server/catalogue";

export const metadata: Metadata = { title: "Delivery and returns" };

export default async function DeliveryPage() {
  const shipping = await getShipping();
  return (
    <PageShell title={delivery.title} className="grid max-w-2xl gap-12">
      <section className="grid gap-5">
        <h2 className="text-h3">Delivery methods</h2>
        <SpecList
          items={shipping.methods.map((method) => ({
            term: method.name,
            value: `${formatMoney(method.price)}, ${method.time}`,
          }))}
        />
        <p>
          Standard delivery is free on orders of{" "}
          {formatMoney(shipping.freeFrom)} or more.
        </p>
      </section>
      <section className="grid gap-5">
        <h2 className="text-h3">The terms</h2>
        <SpecList items={deliveryTerms(shipping)} />
      </section>
      <Prose
        sections={[
          {
            title: "How to return something",
            text: "Send us your order number through the contact form within 30 days of delivery. We reply with the return address. Items need to be unused and in their packaging.",
          },
          {
            title: "Cancelling an order",
            text: "While an order is processing you can cancel it from your account, and a payment you made is refunded. Once it has shipped, return it instead.",
          },
        ]}
      />
    </PageShell>
  );
}
