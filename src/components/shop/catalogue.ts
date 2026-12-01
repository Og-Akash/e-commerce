/**
 * The shop's search, filters, sort and pages, with no React. The address bar is
 * the only place they are kept.
 *
 * Within a group (categories, materials) a product may match any choice. Across
 * groups it must match all of them.
 */
import type { Category, CategoryId, Product } from "@/data/store";
import { formatMoney } from "@/lib/money";

export const sorts = [
  { id: "featured", name: "Featured" },
  { id: "price-up", name: "Price, low to high" },
  { id: "price-down", name: "Price, high to low" },
  { id: "name", name: "Name, A to Z" },
] as const;

export type SortId = (typeof sorts)[number]["id"];

/** Yes or no filters. `id` is also the name in the address. */
export const flags = [
  {
    id: "stock",
    name: "In stock only",
    test: (product: Product) => product.stock.state !== "out",
  },
  {
    id: "sale",
    name: "On sale",
    test: (product: Product) => (product.compareAt ?? 0) > product.price,
  },
  {
    id: "new",
    name: "New arrivals",
    test: (product: Product) => product.isNew,
  },
] as const;

export type FlagId = (typeof flags)[number]["id"];

export const PAGE_SIZE = 12;

const knownMaterials = [
  "Bamboo",
  "Brass",
  "Ceramic",
  "Cotton",
  "Fabric",
  "Glass",
  "Jute",
  "Linen",
  "Porcelain",
  "Steel",
  "Stoneware",
  "Wood",
  "Wool",
];

/** Read from the specs, so a product's materials are written down only once. */
function materialsOf(product: Product) {
  const specs = product.specs.map((spec) => spec.value).join(" ");
  return knownMaterials.filter((material) =>
    new RegExp(`\\b${material}\\b`, "i").test(specs),
  );
}

/** Only materials that something is made of are offered. */
export const materialsIn = (products: Product[]) =>
  knownMaterials.filter((material) =>
    products.some((product) => materialsOf(product).includes(material)),
  );

export function priceRangeOf(products: Product[]) {
  const rupees = products.length
    ? products.map((product) => product.price / 100)
    : [0];
  return {
    min: Math.floor(Math.min(...rupees)),
    max: Math.ceil(Math.max(...rupees)),
  };
}

export type Query = {
  search: string;
  sort: SortId;
  categories: CategoryId[];
  materials: string[];
  /** Whole rupees. */
  min?: number;
  max?: number;
  flags: FlagId[];
  page: number;
};

export const noFilters = {
  search: "",
  categories: [],
  materials: [],
  min: undefined,
  max: undefined,
  flags: [],
  page: 1,
} satisfies Partial<Query>;

const amount = (value: string | null) =>
  value && /^\d{1,6}$/.test(value) ? Number(value) : undefined;

/** Anything unexpected in the address bar is ignored. */
export function readQuery(
  params: URLSearchParams,
  categories: Category[],
  materials: string[],
): Query {
  const list = (key: string) =>
    params.getAll(key).flatMap((value) => value.split(","));
  const askedCategories = list("category");
  const askedMaterials = list("material").map((value) => value.toLowerCase());
  let min = amount(params.get("min"));
  let max = amount(params.get("max"));
  if (min !== undefined && max !== undefined && min > max) {
    [min, max] = [max, min];
  }
  return {
    search: (params.get("q") ?? "").slice(0, 80),
    sort: sorts.find((s) => s.id === params.get("sort"))?.id ?? "featured",
    // kept in the order of the lists, without repeats
    categories: categories
      .map((category) => category.id)
      .filter((id) => askedCategories.includes(id)),
    materials: materials.filter((material) =>
      askedMaterials.includes(material.toLowerCase()),
    ),
    min,
    max,
    flags: flags.map((flag) => flag.id).filter((id) => params.get(id) === "1"),
    page: Math.max(1, amount(params.get("page")) ?? 1),
  };
}

/** The reverse of `readQuery`. Defaults are left out. */
export function toSearch(query: Query) {
  const params = new URLSearchParams();
  if (query.search) params.set("q", query.search);
  if (query.categories.length) {
    params.set("category", query.categories.join(","));
  }
  if (query.materials.length) {
    params.set("material", query.materials.join(",").toLowerCase());
  }
  if (query.min !== undefined) params.set("min", String(query.min));
  if (query.max !== undefined) params.set("max", String(query.max));
  for (const flag of query.flags) params.set(flag, "1");
  if (query.sort !== "featured") params.set("sort", query.sort);
  if (query.page > 1) params.set("page", String(query.page));
  // commas are safe in an address and easier to read than %2C
  return params.toString().replaceAll("%2C", ",");
}

type Group = "categories" | "materials" | FlagId;

/** `skip` leaves one group out, which is how that group's counts are made. */
function matches(product: Product, query: Query, skip?: Group) {
  const text =
    `${product.name} ${product.detail} ${product.category} ${product.description} ${materialsOf(product).join(" ")}`.toLowerCase();
  const price = product.price / 100;
  return (
    query.search
      .toLowerCase()
      .split(/\s+/)
      .every((word) => text.includes(word)) &&
    (skip === "categories" ||
      query.categories.length === 0 ||
      query.categories.includes(product.category)) &&
    (skip === "materials" ||
      query.materials.length === 0 ||
      materialsOf(product).some((m) => query.materials.includes(m))) &&
    (query.min === undefined || price >= query.min) &&
    (query.max === undefined || price <= query.max) &&
    flags.every(
      (flag) =>
        skip === flag.id || !query.flags.includes(flag.id) || flag.test(product),
    )
  );
}

/** The shop's address for a query. */
export function shopHref(query: Query) {
  const search = toSearch(query);
  return search ? `/shop?${search}` : "/shop";
}

/** Every match, in order. `pageOf` cuts out the page to show. */
export function findProducts(products: Product[], query: Query) {
  const found = products.filter((product) => matches(product, query));
  if (query.sort === "price-up") found.sort((a, b) => a.price - b.price);
  if (query.sort === "price-down") found.sort((a, b) => b.price - a.price);
  if (query.sort === "name") found.sort((a, b) => a.name.localeCompare(b.name));
  return found;
}

/** A page past the end shows the last one. */
export function pageOf(found: Product[], page: number) {
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  return {
    current,
    pages,
    shown: found.slice(start, start + PAGE_SIZE),
    from: found.length ? start + 1 : 0,
    to: Math.min(start + PAGE_SIZE, found.length),
  };
}

/** How many products each choice would show, given the other filters. */
export function countChoices(products: Product[], query: Query) {
  const count = (skip: Group, test: (product: Product) => boolean) =>
    products.filter((p) => matches(p, query, skip) && test(p)).length;
  return {
    category: (id: CategoryId) =>
      count("categories", (product) => product.category === id),
    material: (material: string) =>
      count("materials", (product) => materialsOf(product).includes(material)),
    flag: (flag: (typeof flags)[number]) => count(flag.id, flag.test),
  };
}

export const toggle = <T,>(list: T[], value: T) =>
  list.includes(value)
    ? list.filter((other) => other !== value)
    : [...list, value];

/** Each filter in use, with the query that is left when it is removed. */
export function activeFilters(query: Query, categories: Category[]) {
  const money = (value: number) => formatMoney(value * 100);
  const { min, max } = query;
  const price =
    min !== undefined && max !== undefined
      ? `${money(min)} to ${money(max)}`
      : min !== undefined
        ? `${money(min)} and up`
        : max !== undefined
          ? `Up to ${money(max)}`
          : undefined;
  return [
    ...(query.search
      ? [{ label: `Search: ${query.search}`, without: { ...query, search: "" } }]
      : []),
    ...query.categories.map((id) => ({
      label: categories.find((category) => category.id === id)!.name,
      without: { ...query, categories: toggle(query.categories, id) },
    })),
    ...(price
      ? [{ label: price, without: { ...query, min: undefined, max: undefined } }]
      : []),
    ...query.materials.map((material) => ({
      label: material,
      without: { ...query, materials: toggle(query.materials, material) },
    })),
    ...query.flags.map((id) => ({
      label: flags.find((flag) => flag.id === id)!.name,
      without: { ...query, flags: toggle(query.flags, id) },
    })),
  ];
}
