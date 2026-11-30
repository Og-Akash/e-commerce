import { bedroom, categories, closing, delivery, hero, products, type Photo } from "@/data/store";

/**
 * The photographs a product or category can use. Uploads need file storage,
 * which arrives with the database.
 */
export const photoLibrary: Photo[] = [
  ...products.map((product) => product.image),
  ...categories.map((category) => category.image),
  hero.feature.image,
  bedroom.image,
  delivery.image,
  closing.image,
].filter(
  (photo, index, all) => all.findIndex((p) => p.src === photo.src) === index,
);
