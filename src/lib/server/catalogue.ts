/**
 * What shoppers can see: active products, categories and delivery prices.
 * Results are cached. An admin's change clears the cache at once; a change made
 * straight in the database (the seed script, say) shows within a few minutes.
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Category, Product, Shipping } from "@/data/store";
import { LOW_STOCK } from "@/lib/admin/types";
import { database } from "@/prisma/db";
import { photoOf, specsOf } from "./rows";

export const CATALOGUE_TAG = "catalogue";

/** The most of one product a cart holds. */
const CART_LIMIT = 10;

export async function getCatalogue(): Promise<{
  categories: Category[];
  products: Product[];
}> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("minutes");

  const { Category: categories, Product: products } = database().orm.public;
  const [categoryRows, productRows] = await Promise.all([
    categories
      .orderBy([(c) => c.createdAt.asc(), (c) => c.id.asc()])
      .all(),
    products
      .where({ status: "active" })
      .orderBy([(p) => p.createdAt.desc(), (p) => p.id.asc()])
      .all(),
  ]);

  return {
    categories: categoryRows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      image: photoOf(row),
    })),
    products: productRows.map((row) => {
      const reduced = row.compareAt !== null && row.compareAt > row.price;
      return {
        id: row.id,
        name: row.name,
        category: row.categoryId,
        detail: row.detail,
        description: row.description,
        price: row.price,
        compareAt: row.compareAt ?? undefined,
        isNew: row.isNew,
        badge: row.isNew
          ? { label: "New", variant: "solid" as const }
          : reduced
            ? { label: "Sale", variant: "sale" as const }
            : undefined,
        image: photoOf(row),
        specs: specsOf(row.specs),
        // the exact count is only told when it is low
        stock:
          row.stock === 0
            ? { state: "out" as const }
            : row.stock <= LOW_STOCK
              ? { state: "low" as const, left: row.stock }
              : { state: "in" as const },
        max: Math.min(row.stock, CART_LIMIT),
      };
    }),
  };
}

export async function getShipping(): Promise<Shipping> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("minutes");

  const { DeliverySettings, DeliveryMethod } = database().orm.public;
  const [settings, methods] = await Promise.all([
    DeliverySettings.first({ id: 1 }),
    DeliveryMethod.all(),
  ]);
  const ordered = (["standard", "express"] as const).flatMap((id) => {
    const row = methods.find((method) => method.id === id);
    return row ? [{ id, name: row.name, time: row.time, price: row.price }] : [];
  });
  if (!settings || ordered.length < 2) {
    throw new Error("Delivery settings are missing. Run npm run db:seed.");
  }
  return { freeFrom: settings.freeFrom, methods: ordered };
}
