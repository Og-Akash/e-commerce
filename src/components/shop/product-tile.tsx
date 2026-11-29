"use client";

import { useCartUI } from "@/components/shell/cart-provider";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import type { Product } from "@/data/store";

/** A catalogue product: linked to its page, with a quick add. */
export function ProductTile({ product }: { product: Product }) {
  const { add } = useCartUI();
  const soldOut = product.stock.state === "out";
  return (
    <ProductCard
      product={{
        ...product,
        href: `/products/${product.id}`,
        badge: soldOut
          ? { label: "Sold out", variant: "outline" }
          : product.badge,
      }}
      action={
        <Button
          variant="secondary"
          disabled={soldOut}
          onClick={() => add(product.id)}
          aria-label={
            soldOut ? `Sold out: ${product.name}` : `Add to cart: ${product.name}`
          }
          className="w-full px-3"
        >
          {soldOut ? "Sold out" : "Add to cart"}
        </Button>
      }
    />
  );
}
