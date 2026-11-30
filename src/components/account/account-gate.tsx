"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { PageLoading } from "@/components/store/page-shell";
import { UserAvatar } from "@/components/store/user-avatar";
import { Button } from "@/components/ui/button";
import { signOutCustomer } from "@/app/actions/account";
import { useAuthReady, useUser, type User } from "@/lib/auth";
import { useHydrated } from "@/lib/persisted";
import { cn } from "@/lib/utils";

const links = [
  { label: "Overview", href: "/account" },
  { label: "Orders", href: "/account/orders" },
  { label: "Addresses", href: "/account/addresses" },
  { label: "Profile", href: "/account/details" },
] as const;

/**
 * Sends signed-out visitors to sign in. It only hides the screen. Orders and
 * addresses are still kept in this browser; when they move to the database, the
 * server must check the session on every request for them.
 */
export function AccountGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();
  const ready = useAuthReady();
  const user = useUser();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (hydrated && ready && !user && !leaving) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [hydrated, ready, user, leaving, pathname, router]);

  if (!hydrated || !ready || !user || leaving) {
    return <PageLoading label="Loading your account" />;
  }

  return (
    <div className="page-wrap grid grid-cols-[minmax(0,1fr)] content-start gap-8 pt-8 pb-16 sm:pb-24 lg:grid-cols-12 lg:gap-6">
      <aside className="grid content-start gap-4 lg:col-span-3 lg:pr-6">
        <div className="flex items-center gap-3">
          <UserAvatar src={user.avatar} name={user.name} />
          <p className="min-w-0 font-medium break-words">{user.name}</p>
        </div>
        <nav aria-label="Account">
          <ul className="flex flex-wrap gap-2 lg:flex-col">
            {links.map((link) => {
              const current =
                link.href === "/account"
                  ? pathname === link.href
                  : pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center rounded-lg px-4 font-medium transition-colors duration-150",
                      current ? "bg-foreground text-background" : "hover:bg-accent",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <Button
          variant="secondary"
          className="justify-self-start"
          onClick={async () => {
            setLeaving(true);
            await signOutCustomer();
            // a full load drops everything the signed-in pages held in memory
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination
            window.location.assign("/");
          }}
        >
          Sign out
        </Button>
      </aside>
      <div className="min-w-0 lg:col-span-9">{children}</div>
    </div>
  );
}

/** For pages inside the gate, where a user is certain. */
export function WithUser({ children }: { children: (user: User) => ReactNode }) {
  const user = useUser();
  return user ? children(user) : null;
}
