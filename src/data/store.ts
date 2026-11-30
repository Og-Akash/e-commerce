/**
 * The store's own words and page photographs. Products, categories and delivery
 * prices are in the database: see src/lib/server/catalogue.ts. The photographs
 * in public/photos are licensed stand-ins; replace them before launch.
 */
import type { Stock } from "@/components/store/stock-status";
import type { Money } from "@/lib/money";

/** A category's slug. */
export type CategoryId = string;

export type Photo = {
  src: string;
  alt: string;
  /** CSS object-position, for when a frame crops the photograph. */
  position?: string;
};

export type Category = {
  id: CategoryId;
  name: string;
  description: string;
  image: Photo;
};

export type Product = {
  id: string;
  name: string;
  category: CategoryId;
  detail: string;
  price: Money;
  compareAt?: Money;
  isNew: boolean;
  badge?: { label: string; variant: "solid" | "sale" };
  image: Photo;
  description: string;
  specs: { term: string; value: string }[];
  stock: Stock;
  /** The most one cart can hold: the units on hand, capped. 0 is sold out. */
  max: number;
};

export type ShippingId = "standard" | "express";

export type Shipping = {
  /** Standard delivery is free from this subtotal. */
  freeFrom: Money;
  methods: { id: ShippingId; name: string; time: string; price: Money }[];
};

export const store = {
  name: "Storefront",
  year: "2026",
  description:
    "Lamps, throws, cushions and tableware for the home, ordered online.",
} as const;

/** One wording for the main action, everywhere it appears. */
export const mainAction = { label: "Shop the collection", href: "/shop" } as const;

export const countries = [
  "United States",
  "Canada",
  "United Kingdom",
  "Australia",
  "India",
] as const;

export const hero = {
  title: "Home goods for the bedroom and table",
  /** The lowest price in the catalogue is added after this. */
  lead: "Lamps, throws, cushions and tableware to make a home comfortable.",
  secondary: { label: "See categories", href: "/#categories" },
  /** The large photograph. It links to this category. */
  feature: {
    category: "textiles",
    name: "Cushions and bedding",
    image: {
      src: "/photos/photo-m61856012.jpg",
      alt: "Striped cushions on a white bed beside a wall lamp and a bright window",
      position: "40% 50%",
    } satisfies Photo,
  },
  /**
   * The two beside it, if they are on sale; otherwise others take their place.
   * The grid below the hero leaves them out.
   */
  productIds: ["ceramic-table-lamp", "bowl-and-carafe"],
};

/** 12 to 40 words. `strong` is the part that turns to the accent colour. */
export const statement = {
  before:
    "A short list of things for the rooms you use most: a lamp to read by, a throw for cold evenings and a cup you reach for",
  strong: "every morning.",
};

export const bedroom = {
  title: "Bedding and cushions",
  lead: "Duvet sets, cushions and throws in stripes, prints and knits, made to be layered through the year.",
  details: [
    { term: "Sizes", value: "Single, double and king" },
    { term: "Care", value: "Machine wash at 40 °C" },
    { term: "Colours", value: "Grey, stripe and print" },
  ],
  action: "Shop textiles",
  image: {
    src: "/photos/photo-m61879403-960.jpg",
    alt: "Unmade bed with grey linen in front of an open window and an iron balcony rail",
  } satisfies Photo,
};

export const delivery = {
  title: "Delivery and returns",
  lead: "The terms in full, before you add anything to your cart.",
  /** The delivery prices come first; they are read from the database. */
  details: [
    { term: "Dispatch", value: "Within 2 working days" },
    { term: "Returns", value: "30 days for unused items" },
    { term: "Damaged in transit", value: "Replaced or refunded" },
  ],
  image: {
    src: "/photos/photo-m61777357-960.jpg",
    alt: "Grey striped duvet on a bed below a window",
    position: "50% 100%",
  } satisfies Photo,
};

export const closing = {
  title: "Start with one lamp, throw or cup",
  lead: "Add it to your cart and see the delivery cost straight away.",
  image: {
    src: "/photos/photo-c7.jpg",
    alt: "Cup of coffee with leaf latte art on a saucer on a grey slate table",
    position: "50% 42%",
  } satisfies Photo,
};
