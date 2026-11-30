"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader, type NavItem } from "@/components/store/site-header";
import { UserAvatar } from "@/components/store/user-avatar";
import { categories, mainAction, products, store } from "@/data/store";
import { useUser } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { formatMoney } from "@/lib/money";
import { useCartUI } from "./cart-provider";
import { Mark } from "./mark";

const featured = products[0];

const items: NavItem[] = [
  {
    label: "Shop",
    href: "/shop",
    panel: {
      columns: categories.map((category) => ({
        title: category.name,
        links: [
          {
            label: `All ${category.name.toLowerCase()}`,
            description: category.description,
            href: `/shop?category=${category.id}`,
          },
          ...products
            .filter((product) => product.category === category.id)
            .map((product) => ({
              label: product.name,
              description: formatMoney(product.price),
              href: `/products/${product.id}`,
            })),
        ],
      })),
      card: {
        label: featured.name,
        description: `New, ${formatMoney(featured.price)}`,
        href: `/products/${featured.id}`,
        image: featured.image,
      },
    },
  },
  ...categories.map((category) => ({
    label: category.name,
    href: `/shop?category=${category.id}`,
  })),
  { label: "Delivery", href: "/delivery" },
];

function HeaderView({ isHome }: { isHome: boolean }) {
  const { openCart } = useCartUI();
  const { count } = useCart();
  const user = useUser();

  return (
    <SiteHeader
      name={store.name}
      mark={<Mark />}
      items={items}
      // elsewhere each page has its own filled button
      action={isHome ? mainAction : undefined}
      search={{ label: "Search products", href: "/shop" }}
      account={
        user
          ? { label: "Your account", href: "/account" }
          : { label: "Sign in", href: "/login" }
      }
      accountIcon={
        user?.avatar ? (
          <UserAvatar src={user.avatar} name={user.name} className="size-8" />
        ) : undefined
      }
      onCartClick={openCart}
      cartCount={count}
    />
  );
}

function HeaderForPath() {
  return <HeaderView isHome={usePathname() === "/"} />;
}

export function StoreHeader() {
  // the path is unknown while some dynamic pages prerender
  return (
    <Suspense fallback={<HeaderView isHome={false} />}>
      <HeaderForPath />
    </Suspense>
  );
}
