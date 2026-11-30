import { hero, type Product } from "@/data/store";

/**
 * The two products beside the hero photograph: the chosen ones while they are on
 * sale, then others, preferring categories the hero doesn't already show.
 */
export function heroPicks(products: Product[]) {
  const picks = hero.productIds.flatMap(
    (id) => products.find((product) => product.id === id) ?? [],
  );
  for (const fresh of [true, false]) {
    for (const product of products) {
      if (picks.length >= 2) break;
      const shown = [hero.feature.category, ...picks.map((p) => p.category)];
      if (!picks.includes(product) && !(fresh && shown.includes(product.category))) {
        picks.push(product);
      }
    }
  }
  return picks.slice(0, 2);
}
