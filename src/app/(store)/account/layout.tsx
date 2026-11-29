import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountGate } from "@/components/account/account-gate";
import { PageLoading } from "@/components/store/page-shell";

export const metadata: Metadata = { robots: { index: false } };

export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <Suspense fallback={<PageLoading label="Loading your account" />}>
      <AccountGate>{children}</AccountGate>
    </Suspense>
  );
}
