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
            text: "If you create an account, your name, email and a scrambled form of your password (a salted hash, not the password itself) are saved in our database, and a cookie keeps you signed in. Your cart, addresses and orders are saved only in this browser’s local storage. Card numbers are not saved.",
          },
          {
            title: "How to delete it",
            text: "Clearing this site’s data in your browser settings removes what the browser holds. It doesn’t delete your account; deleting an account isn’t built yet.",
          },
        ]}
      />
    </PageShell>
  );
}
