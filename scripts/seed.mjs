/**
 * Puts the starting catalogue into the database.
 *
 *   npm run db:seed
 *
 * It only adds what is missing, so running it again is safe: rows that exist,
 * including ones edited in the admin, are left as they are. It never deletes. A
 * seeded product that was deleted in the admin comes back. It adds no orders,
 * customers, couriers or accounts.
 */
import { readFileSync } from "node:fs";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import { verifiedUrl } from "../src/prisma/tls.ts";
import {
  categories,
  deliveryMethods,
  deliverySettings,
  products,
} from "./seed-data.mjs";

const columns = ({ image }) => ({
  imageSrc: image.src,
  imageAlt: image.alt,
  imagePosition: image.position ?? null,
});

let db;
try {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set.");
  const contract = JSON.parse(
    readFileSync(new URL("../src/prisma/contract.json", import.meta.url), "utf8"),
  );
  db = postgres({
    contract: contractFromJson(contract),
    url: verifiedUrl(process.env.DATABASE_URL),
  });

  // all or nothing
  const added = await db.transaction(async (tx) => {
    const { Category, Product, DeliverySettings, DeliveryMethod } =
      tx.orm.public;
    const count = { categories: 0, products: 0, delivery: 0 };
    const now = Date.now();
    // the shop lists newest first, so the first in each list is the newest
    const at = (secondsAgo) => new Date(now - secondsAgo * 1000);

    for (const [index, category] of categories.entries()) {
      if (await Category.first({ id: category.id })) continue;
      const { image, ...rest } = category;
      await Category.create({
        ...rest,
        ...columns({ image }),
        createdAt: at(categories.length - index),
      });
      count.categories++;
    }

    const existing = new Set(
      (await Product.select("id").all()).map((row) => row.id),
    );
    for (const [index, product] of products.entries()) {
      if (existing.has(product.id)) continue;
      const { image, ...rest } = product;
      await Product.create({
        ...rest,
        ...columns({ image }),
        createdAt: at(index * 60),
      });
      count.products++;
    }

    if (!(await DeliverySettings.first({ id: 1 }))) {
      await DeliverySettings.create({ id: 1, ...deliverySettings });
      count.delivery++;
    }
    for (const method of deliveryMethods) {
      if (await DeliveryMethod.first({ id: method.id })) continue;
      await DeliveryMethod.create(method);
      count.delivery++;
    }
    return count;
  });

  console.log(
    `Added ${added.categories} of ${categories.length} categories, ` +
      `${added.products} of ${products.length} products and ` +
      `${added.delivery} of ${deliveryMethods.length + 1} delivery rows. The rest were there already.`,
  );
} catch (error) {
  // never print the whole error: a database error can include the address
  console.error(`Seeding failed, and nothing was changed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await db?.close();
}
