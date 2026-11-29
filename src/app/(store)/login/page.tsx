import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { PageLoading, PageShell } from "@/components/store/page-shell";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return (
    <PageShell title="Sign in" className="w-full max-w-md">
      <Suspense fallback={<PageLoading />}>
        <AuthForm mode="login" />
      </Suspense>
    </PageShell>
  );
}
