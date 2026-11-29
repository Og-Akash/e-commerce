import type { Metadata } from "next";
import { Prose } from "@/components/info/prose";
import { PageShell } from "@/components/store/page-shell";

export const metadata: Metadata = { title: "Privacy", robots: { index: false } };

export default function PrivacyPage() {
  return (
    <PageShell
      title="Privacy"
      lead="Placeholder, not a privacy policy. Replace it with your own, checked for the countries you sell to, before launch."
    >
      <Prose
        sections={[
          {
            title: "What this demo saves",
            text: "Your cart, demo accounts, addresses and orders are saved in this browser’s local storage. The store’s code does not send them to a server. Passwords and card numbers are not saved.",
          },
          {
            title: "How to delete it",
            text: "Clear this site’s data in your browser settings.",
          },
        ]}
      />
    </PageShell>
  );
}
