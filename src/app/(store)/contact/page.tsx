import type { Metadata } from "next";
import { ContactForm } from "@/components/info/contact-form";
import { PageShell } from "@/components/store/page-shell";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <PageShell
      title="Contact"
      lead="Ask about a product, a delivery or a return."
      className="w-full max-w-xl"
    >
      <ContactForm />
    </PageShell>
  );
}
