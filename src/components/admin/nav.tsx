"use client";

import {
  ChartColumn,
  LayoutDashboard,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Tags,
  Truck,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useLayoutEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { label: "Overview", href: "/admin", Icon: LayoutDashboard },
  { label: "Analytics", href: "/admin/analytics", Icon: ChartColumn },
  { label: "Orders", href: "/admin/orders", Icon: ShoppingBag },
  { label: "Products", href: "/admin/products", Icon: Package },
  { label: "Categories", href: "/admin/categories", Icon: Tags },
  { label: "Customers", href: "/admin/customers", Icon: Users },
  { label: "Couriers", href: "/admin/couriers", Icon: Truck },
  { label: "Settings", href: "/admin/settings", Icon: Settings },
] as const;

/** A column beside the page from 1024px; below that, it opens from a button. */
function Links({ pathname }: { pathname: string | null }) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  useLayoutEffect(() => () => setOpen(false), []);
  const Icon = open ? X : Menu;
  const matches = (href: string) =>
    pathname !== null &&
    (href === "/admin"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <nav aria-label="Admin" className="grid gap-2">
      <Button
        variant="secondary"
        className="justify-between lg:hidden"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
      >
        {links.find((link) => matches(link.href))?.label ?? "Menu"}
        <Icon aria-hidden />
      </Button>
      <ul id={listId} className={cn("gap-1 lg:grid", open ? "grid" : "hidden")}>
        {links.map(({ label, href, Icon }) => {
          const current = matches(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium transition-colors duration-150",
                  current ? "bg-foreground text-background" : "hover:bg-accent",
                )}
              >
                <Icon aria-hidden className="size-4 shrink-0" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export const AdminNav = () => <Links pathname={usePathname()} />;

/** Holds the place while the address is not yet known. */
export const AdminNavFallback = () => <Links pathname={null} />;
