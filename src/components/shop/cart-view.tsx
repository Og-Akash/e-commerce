"use client";

import Link from "next/link";
import { CartLine } from "@/components/store/cart-line";
import { EmptyState } from "@/components/store/empty-state";
import { OrderSummary } from "@/components/store/order-summary";
import { PendingNotice } from "@/components/checkout/pending-notice";
import { useStoreData } from "@/components/shell/store-data";
import { PageLoading } from "@/components/store/page-shell";
import { buttonVariants } from "@/components/ui/button";
import { removeFromCart, setQuantity, shippingCost, useCart } from "@/lib/cart";
import { formatMoney } from "@/lib/money";
import { useHydrated } from "@/lib/persisted";

export function CartView() {
  const hydrated = useHydrated();
  const { items, subtotal } = useCart();
  const { shipping } = useStoreData();

  if (!hydrated) return <PageLoading label="Loading your cart" />;

  if (items.length === 0) {
    return (
      <div className="grid gap-6">
        <PendingNotice />
        <EmptyState
          title="Your cart is empty"
          action={
            <Link href="/shop" className={buttonVariants()}>
              Shop the collection
            </Link>
          }
        />
      </div>
    );
  }

  const short = shipping.freeFrom - subtotal;
  return (
    <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-6">
      <div className="empty:hidden lg:col-span-2">
        <PendingNotice />
      </div>
      <ul>
        {items.map((item) => (
          <CartLine
            key={item.id}
            item={item}
            onQuantityChange={(quantity) => setQuantity(item.id, quantity)}
            onRemove={() => removeFromCart(item.id)}
          />
        ))}
      </ul>
      <OrderSummary
        subtotal={subtotal}
        shipping={shippingCost(shipping, "standard", subtotal)}
      >
        <p className="text-small">
          {short > 0
            ? `Add ${formatMoney(short)} more for free standard delivery.`
            : "Your order has free standard delivery."}
        </p>
        <div className="grid gap-3">
          <Link href="/checkout" className={buttonVariants({ size: "lg" })}>
            Go to checkout
          </Link>
          <Link
            href="/shop"
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            Continue shopping
          </Link>
        </div>
      </OrderSummary>
    </div>
  );
}
