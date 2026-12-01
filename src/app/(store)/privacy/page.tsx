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
            text: "If you create an account, your name, email and a scrambled form of your password (a salted hash, not the password itself) are saved in our database, and a cookie keeps you signed in. When you order, with or without an account, your name, email, mobile number, delivery address and order are saved there too. Your cart and saved addresses stay in this browser’s local storage.",
          },
          {
            title: "Paying",
            text: "Payment is handled by Cashfree. We send it your name, email, mobile number and the amount. You type card or bank details on its page; they never reach this site.",
          },
          {
            title: "How to delete it",
            text: "Clearing this site’s data in your browser settings removes what the browser holds. It doesn’t delete your account or your orders; deleting them from the website isn’t built yet.",
          },
        ]}
      />
    </PageShell>
  );
}
