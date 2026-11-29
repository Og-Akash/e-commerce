import { categories, products, type CategoryId } from "@/data/store";

export const sorts = [
  { id: "featured", name: "Featured" },
  { id: "price-up", name: "Price, low to high" },
  { id: "price-down", name: "Price, high to low" },
  { id: "name", name: "Name, A to Z" },
] as const;

export type SortId = (typeof sorts)[number]["id"];

/** Anything unexpected in the address bar falls back to the default. */
export function readQuery(params: URLSearchParams) {
  const category = categories.find((c) => c.id === params.get("category"))?.id;
  const sort = sorts.find((s) => s.id === params.get("sort"))?.id;
  return {
    category: category as CategoryId | undefined,
    sort: (sort ?? "featured") as SortId,
    search: (params.get("q") ?? "").slice(0, 80),
  };
}

export function findProducts({
  category,
  sort,
  search,
}: ReturnType<typeof readQuery>) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const found = products.filter((product) => {
    const text =
      `${product.name} ${product.detail} ${product.category} ${product.description}`.toLowerCase();
    return (
      (!category || product.category === category) &&
      words.every((word) => text.includes(word))
    );
  });
  if (sort === "price-up") found.sort((a, b) => a.price - b.price);
  if (sort === "price-down") found.sort((a, b) => b.price - a.price);
  if (sort === "name") found.sort((a, b) => a.name.localeCompare(b.name));
  return found;
}
