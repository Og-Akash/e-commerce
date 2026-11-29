import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AdminNav, AdminNavFallback } from "@/components/admin/nav";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { Mark } from "@/components/shell/mark";
import { buttonVariants } from "@/components/ui/button";
import { store } from "@/data/store";
import { requireAdmin } from "@/lib/admin/auth";

async function SignedInAs() {
  const { email } = await requireAdmin();
  return (
    <p className="text-small">
      Signed in as
      <span className="block font-medium wrap-anywhere">{email}</span>
    </p>
  );
}

/**
 * The frame around every admin page except sign-in. It reads no data itself, so
 * it is not the guard: the repository checks the session on every call.
 */
export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex-1 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-30 focus:rounded-lg focus:bg-foreground focus:px-4 focus:py-3 focus:text-background"
      >
        Skip to content
      </a>
      <header className="ground-surface flex min-w-0 flex-col gap-3 p-3 lg:sticky lg:top-0 lg:h-svh lg:gap-6 lg:overflow-y-auto lg:p-4">
        <p className="flex items-center gap-2 px-3 pt-2 font-semibold">
          <Mark />
          {store.name} admin
        </p>
        <Suspense fallback={<AdminNavFallback />}>
          <AdminNav />
        </Suspense>
        <div className="flex flex-wrap items-center gap-2 px-1 lg:mt-auto lg:grid">
          <div className="min-w-0 px-2 max-lg:w-full">
            <Suspense fallback={<p className="text-small">Checking sign-in</p>}>
              <SignedInAs />
            </Suspense>
          </div>
          <Link
            href="/"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <ExternalLink aria-hidden />
            View store
          </Link>
          <SignOutButton />
        </div>
      </header>
      <main id="main" tabIndex={-1} className="min-w-0">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)] content-start gap-6 p-4 pb-16 sm:p-8 sm:pb-24">
          <p className="rounded-xl bg-surface px-4 py-3 text-small">
            <strong className="font-medium">Demo data.</strong> Changes are held
            in server memory and reset on restart. The store doesn’t read or
            write this data yet.
          </p>
          {children}
        </div>
      </main>
    </div>
  );
}
