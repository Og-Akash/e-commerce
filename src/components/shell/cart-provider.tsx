"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CartDrawer } from "@/components/store/cart-drawer";
import { useStoreData } from "./store-data";
import {
  addToCart,
  removeFromCart,
  setQuantity,
  shippingCost,
  useCart,
} from "@/lib/cart";

type CartUI = {
  openCart: () => void;
  /** Adds to the saved cart and shows it. */
  add: (productId: string, quantity?: number) => void;
};

const CartContext = createContext<CartUI | null>(null);

export function useCartUI() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCartUI needs a CartProvider above it");
  return value;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { items, subtotal } = useCart();
  const { products, shipping } = useStoreData();

  const value = useMemo<CartUI>(
    () => ({
      openCart: () => setOpen(true),
      add: (productId, quantity) => {
        const product = products.find((candidate) => candidate.id === productId);
        if (product) addToCart(product, quantity);
        setOpen(true);
      },
    }),
    [products],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartDrawer
        open={open}
        onOpenChange={setOpen}
        items={items}
        shipping={shippingCost(shipping, "standard", subtotal)}
        onQuantityChange={setQuantity}
        onRemove={removeFromCart}
      />
    </CartContext.Provider>
  );
}
