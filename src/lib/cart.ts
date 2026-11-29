"use client";

import type { CartItem } from "@/components/store/cart-line";
import { products, shipping, type Product } from "@/data/store";
import type { Money } from "@/lib/money";
import { createPersistedStore } from "@/lib/persisted";

/** Only ids and quantities are stored: prices always come from the catalogue. */
type Line = { id: string; quantity: number };

const cart = createPersistedStore<Line[]>(
  "storefront.cart",
  [],
  (value) =>
    Array.isArray(value) &&
    value.every(
      (line) =>
        typeof line?.id === "string" && Number.isInteger(line?.quantity),
    ),
);

export function maxQuantity(product: Product) {
  if (product.stock.state === "out") return 0;
  return product.stock.state === "low" ? product.stock.left : 10;
}

function toItems(lines: Line[]): CartItem[] {
  return lines.flatMap((line) => {
    const product = products.find((candidate) => candidate.id === line.id);
    if (!product) return [];
    const max = maxQuantity(product);
    if (max === 0) return [];
    return [
      {
        id: product.id,
        name: product.name,
        variant: product.detail,
        image: product.image,
        unitPrice: product.price,
        quantity: Math.min(Math.max(line.quantity, 1), max),
        max,
        href: `/products/${product.id}`,
      },
    ];
  });
}

export const subtotalOf = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

export type ShippingId = (typeof shipping.methods)[number]["id"];

/** Standard delivery is free from the threshold; express is always charged. */
export function shippingCost(id: ShippingId, subtotal: Money): Money {
  const method = shipping.methods.find((candidate) => candidate.id === id)!;
  return id === "standard" && subtotal >= shipping.freeFrom ? 0 : method.price;
}

export function addToCart(id: string, quantity = 1) {
  const product = products.find((candidate) => candidate.id === id);
  if (!product || maxQuantity(product) === 0) return;
  const max = maxQuantity(product);
  cart.set((lines) =>
    lines.some((line) => line.id === id)
      ? lines.map((line) =>
          line.id === id
            ? { id, quantity: Math.min(max, line.quantity + quantity) }
            : line,
        )
      : [...lines, { id, quantity: Math.min(max, quantity) }],
  );
}

export const setQuantity = (id: string, quantity: number) =>
  cart.set((lines) =>
    lines.map((line) => (line.id === id ? { id, quantity } : line)),
  );

export const removeFromCart = (id: string) =>
  cart.set((lines) => lines.filter((line) => line.id !== id));

export const clearCart = () => cart.set([]);

export function useCart() {
  const items = toItems(cart.useValue());
  return {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: subtotalOf(items),
  };
}
