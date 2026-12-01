"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader, type NavItem } from "@/components/store/site-header";
import { UserAvatar } from "@/components/store/user-avatar";
import { mainAction, store, type Category, type Product } from "@/data/store";
import { useUser } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { formatMoney } from "@/lib/money";
import { useCartUI } from "./cart-provider";
import { Mark } from "./mark";

/** The menu lists a few of each category; the shop has the rest. */
const PER_COLUMN = 4;

type Menu = {
  categories: Category[];
  products: Pick<
    Product,
    "id" | "name" | "category" | "price" | "image" | "isNew"
  >[];
};

function navItems({ categories, products }: Menu): NavItem[] {
  const featured = products.find((product) => product.isNew) ?? products[0];
  return [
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
              .slice(0, PER_COLUMN)
              .map((product) => ({
                label: product.name,
                description: formatMoney(product.price),
                href: `/products/${product.id}`,
              })),
          ],
        })),
        card: featured
          ? {
              label: featured.name,
              description: featured.isNew
                ? `New, ${formatMoney(featured.price)}`
                : formatMoney(featured.price),
              href: `/products/${featured.id}`,
              image: featured.image,
            }
          : undefined,
      },
    },
    ...categories.map((category) => ({
      label: category.name,
      href: `/shop?category=${category.id}`,
    })),
    { label: "Delivery", href: "/delivery" },
  ];
}

function HeaderView({ isHome, items }: { isHome: boolean; items: NavItem[] }) {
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

function HeaderForPath({ items }: { items: NavItem[] }) {
  return <HeaderView isHome={usePathname() === "/"} items={items} />;
}

export function StoreHeader(menu: Menu) {
  const items = navItems(menu);
  // the path is unknown while some dynamic pages prerender
  return (
    <Suspense fallback={<HeaderView isHome={false} items={items} />}>
      <HeaderForPath items={items} />
    </Suspense>
  );
}
