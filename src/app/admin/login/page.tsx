import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin/login-form";
import { Mark } from "@/components/shell/mark";
import { store } from "@/data/store";
import { getAdmin } from "@/lib/admin/auth";
import { adminConfig, safeAdminPath } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Sign in" };

async function SignIn({
  searchParams,
}: Pick<PageProps<"/admin/login">, "searchParams">) {
  const next = safeAdminPath((await searchParams).next);
  if (await getAdmin()) redirect(next);

  if (!adminConfig()) {
    return (
      <div className="grid gap-3 rounded-xl bg-surface p-4">
        <p className="font-medium">Admin sign-in is not set up.</p>
        <p>
          Set ADMIN_EMAIL, ADMIN_PASSWORD (12 characters or more) and
          ADMIN_SESSION_SECRET (32 or more) in .env.local, then restart the
          server. .env.example shows the format.
        </p>
      </div>
    );
  }
  return <AdminLoginForm next={next} />;
}

export default function AdminLoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  return (
    <main className="ground-surface grid flex-1 place-items-center p-6">
      <div className="ground-base grid w-full max-w-md gap-8 rounded-2xl p-6 sm:p-12">
        <div className="grid gap-3">
          <p className="flex items-center gap-2 font-semibold">
            <Mark />
            {store.name} admin
          </p>
          <h1 className="text-h3">Sign in to the admin</h1>
        </div>
        <Suspense
          fallback={
            <div role="status" className="h-64 animate-pulse rounded-xl bg-surface">
              <span className="sr-only">Loading</span>
            </div>
          }
        >
          <SignIn searchParams={searchParams} />
        </Suspense>
        <Link href="/" className="w-fit text-small underline underline-offset-4">
          Back to the store
        </Link>
      </div>
    </main>
  );
}
