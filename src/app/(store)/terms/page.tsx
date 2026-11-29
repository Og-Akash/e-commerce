import type { Metadata } from "next";
import { Prose } from "@/components/info/prose";
import { PageShell } from "@/components/store/page-shell";

export const metadata: Metadata = { title: "Terms", robots: { index: false } };

export default function TermsPage() {
  return (
    <PageShell
      title="Terms"
      lead="Placeholder, not legal terms. Replace it with your own terms of sale before launch."
    >
      <Prose
        sections={[
          {
            title: "A demo store",
            text: "Nothing here is for sale. Orders and payments are simulated, no contract is formed and nothing is delivered.",
          },
        ]}
      />
    </PageShell>
  );
}
