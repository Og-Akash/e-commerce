"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Product, Shipping } from "@/data/store";

/** Only what the cart and checkout need to know about each product. */
export type CartProduct = Pick<
  Product,
  "id" | "name" | "detail" | "price" | "image" | "max"
>;

type StoreData = { products: CartProduct[]; shipping: Shipping };

const StoreDataContext = createContext<StoreData | null>(null);

/** Today's prices and delivery rates, read on the server by the store layout. */
export function StoreDataProvider({
  children,
  ...data
}: StoreData & { children: ReactNode }) {
  return <StoreDataContext value={data}>{children}</StoreDataContext>;
}

export function useStoreData() {
  const data = useContext(StoreDataContext);
  if (!data) throw new Error("useStoreData needs a StoreDataProvider above it");
  return data;
}
