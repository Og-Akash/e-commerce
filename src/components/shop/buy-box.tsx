"use client";

import { useState } from "react";
import { useCartUI } from "@/components/shell/cart-provider";
import { QuantityStepper } from "@/components/store/quantity-stepper";
import { Button } from "@/components/ui/button";
import type { Product } from "@/data/store";
import { maxQuantity, useCart } from "@/lib/cart";

export function BuyBox({ product }: { product: Product }) {
  const { add } = useCartUI();
  const { items } = useCart();
  const [quantity, setQuantity] = useState(1);
  const max = maxQuantity(product);
  const inCart = items.find((item) => item.id === product.id)?.quantity ?? 0;
  const left = Math.max(0, max - inCart);

  if (max === 0) {
    return (
      <Button size="lg" variant="secondary" disabled className="w-full">
        Sold out
      </Button>
    );
  }

  return (
    <div className="grid gap-3">
      <div className="flex gap-3">
        <QuantityStepper
          value={Math.min(quantity, Math.max(left, 1))}
          max={Math.max(left, 1)}
          onValueChange={setQuantity}
          label={`Quantity of ${product.name}`}
        />
        <Button
          size="lg"
          className="flex-1"
          disabled={left === 0}
          onClick={() => {
            add(product.id, Math.min(quantity, left));
            setQuantity(1);
          }}
        >
          Add to cart
        </Button>
      </div>
      {left === 0 ? (
        <p className="text-small">All the stock we have is in your cart.</p>
      ) : null}
    </div>
  );
}
