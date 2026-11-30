/**
 * DUMMY DATA. Every name, price, size and delivery term here is made up.
 * Replace it all, and the stand-in photographs, before launch.
 * Prices are in minor units: 6800 is $68.00.
 */
import type { Stock } from "@/components/store/stock-status";
import type { Money } from "@/lib/money";

export type CategoryId = "lighting" | "textiles" | "tableware";

export type Photo = {
  src: string;
  alt: string;
  /** CSS object-position, for when a frame crops the photograph. */
  position?: string;
};

export type Product = {
  id: string;
  name: string;
  category: CategoryId;
  detail: string;
  price: Money;
  compareAt?: Money;
  badge?: { label: string; variant: "solid" | "sale" };
  image: Photo;
  description: string;
  specs: { term: string; value: string }[];
  stock: Stock;
};

export const store = {
  name: "Storefront",
  year: "2026",
  description:
    "Lamps, throws, cushions and tableware for the home, ordered online.",
} as const;

/** One wording for the main action, everywhere it appears. */
export const mainAction = { label: "Shop the collection", href: "/shop" } as const;

export const shipping = {
  freeFrom: 15000,
  methods: [
    {
      id: "standard",
      name: "Standard delivery",
      time: "3 to 5 working days",
      price: 800,
    },
    {
      id: "express",
      name: "Express delivery",
      time: "1 to 2 working days",
      price: 1800,
    },
  ],
} as const;

export const countries = [
  "United States",
  "Canada",
  "United Kingdom",
  "Australia",
  "India",
] as const;

export const categories: {
  id: CategoryId;
  name: string;
  description: string;
  image: Photo;
}[] = [
  {
    id: "lighting",
    name: "Lighting",
    description: "Table and desk lamps",
    image: {
      src: "/photos/photo-f111602652.jpg",
      alt: "Brass desk lamp with a curved arm on a wooden base",
      position: "40% 50%",
    },
  },
  {
    id: "textiles",
    name: "Textiles",
    description: "Throws, cushions and bedding",
    image: {
      src: "/photos/photo-m61777177-960.jpg",
      alt: "Three folded knitted throws in pale grey, lime and slate on a wooden table",
      position: "56% 50%",
    },
  },
  {
    id: "tableware",
    name: "Tableware",
    description: "Cups, bowls and carafes",
    image: {
      src: "/photos/photo-c187.jpg",
      alt: "Two hands holding a cup of coffee on a saucer over a pale wooden table",
    },
  },
];

export const products: Product[] = [
  {
    id: "ceramic-table-lamp",
    name: "Cream ceramic table lamp",
    category: "lighting",
    detail: "Fabric shade, ceramic base",
    price: 6800,
    badge: { label: "New", variant: "solid" },
    image: {
      src: "/photos/photo-d88-960.jpg",
      alt: "Cream table lamp with a ceramic base in low sunlight",
    },
    description:
      "A table lamp with a rounded cream base and a wide fabric shade, sized for a bedside or a side table.",
    specs: [
      { term: "Base", value: "Glazed ceramic" },
      { term: "Shade", value: "Fabric" },
      { term: "Height", value: "48 cm" },
    ],
    stock: { state: "in" },
  },
  {
    id: "striped-throw",
    name: "Striped throw",
    category: "textiles",
    detail: "Fringed edge",
    price: 8600,
    image: {
      src: "/photos/photo-f65239562-960.jpg",
      alt: "Folded throw with brown and orange stripes and a fringed edge",
      position: "68% 50%",
    },
    description:
      "A striped throw in brown, orange and cream, finished with a fringe on the edge.",
    specs: [
      { term: "Material", value: "Wool blend" },
      { term: "Size", value: "130 x 170 cm" },
      { term: "Care", value: "Dry clean" },
    ],
    stock: { state: "in" },
  },
  {
    id: "cup-and-saucer",
    name: "White cup and saucer",
    category: "tableware",
    detail: "One cup, one saucer",
    price: 1800,
    image: {
      src: "/photos/photo-c17-960.jpg",
      alt: "Small white cup of coffee on a saucer, seen from above on grey boards",
    },
    description:
      "A small white cup with a matching saucer, for espresso or a short coffee.",
    specs: [
      { term: "Material", value: "Porcelain" },
      { term: "Capacity", value: "120 ml" },
      { term: "Care", value: "Dishwasher safe" },
    ],
    stock: { state: "in" },
  },
  {
    id: "gooseneck-lamp",
    name: "Black gooseneck lamp",
    category: "lighting",
    detail: "Bendable neck",
    price: 4200,
    compareAt: 5500,
    badge: { label: "Sale", variant: "sale" },
    image: {
      src: "/photos/photo-f131795682-960.jpg",
      alt: "Black desk lamp with a bendable neck and a round base",
    },
    description:
      "A black desk lamp with a neck that bends to put the light where you are working.",
    specs: [
      { term: "Material", value: "Painted steel" },
      { term: "Height", value: "42 cm" },
      { term: "Cable", value: "1.5 m" },
    ],
    stock: { state: "low", left: 3 },
  },
  {
    id: "cushion-pair",
    name: "Printed cushion pair",
    category: "textiles",
    detail: "Mint and mustard prints",
    price: 4800,
    image: {
      src: "/photos/photo-m61880133-960.jpg",
      alt: "A mint cushion and a mustard cushion below a window with white blinds",
      position: "50% 100%",
    },
    description:
      "Two printed cushions, one mint and one mustard, supplied with their pads.",
    specs: [
      { term: "Covers", value: "Cotton" },
      { term: "Size", value: "45 x 45 cm" },
      { term: "Care", value: "Machine wash at 30 °C" },
    ],
    stock: { state: "in" },
  },
  {
    id: "bowl-and-carafe",
    name: "Ramekin and milk carafe",
    category: "tableware",
    detail: "White bowl, glass carafe",
    price: 3200,
    image: {
      src: "/photos/photo-m61665613-960.jpg",
      alt: "Glass carafe of milk beside a white bowl of fruit on a cork mat",
      position: "50% 65%",
    },
    description:
      "A white ramekin and a small glass carafe for breakfast at the table.",
    specs: [
      { term: "Bowl", value: "Porcelain, 300 ml" },
      { term: "Carafe", value: "Glass, 250 ml" },
      { term: "Care", value: "Dishwasher safe" },
    ],
    stock: { state: "in" },
  },
  {
    id: "grey-duvet-set",
    name: "Grey linen duvet set",
    category: "textiles",
    detail: "Washed grey",
    price: 12400,
    image: {
      src: "/photos/photo-m61847874-960.jpg",
      alt: "Knitted pillow and rumpled grey linen against a dark wooden headboard",
      position: "66% 50%",
    },
    description:
      "A washed grey linen duvet cover with matching pillowcases.",
    specs: [
      { term: "Material", value: "Linen" },
      { term: "Sizes", value: "Single, double and king" },
      { term: "Care", value: "Machine wash at 40 °C" },
    ],
    stock: { state: "in" },
  },
  {
    id: "blue-serving-bowl",
    name: "Blue glazed bowl",
    category: "tableware",
    detail: "Deep serving bowl",
    price: 3600,
    image: {
      src: "/photos/photo-m150619721-500.jpg",
      alt: "Blue glazed bowl holding slices of dark bread, with butter on a plate",
    },
    description:
      "A deep serving bowl with a blue glaze that varies from piece to piece.",
    specs: [
      { term: "Material", value: "Stoneware" },
      { term: "Width", value: "22 cm" },
      { term: "Care", value: "Dishwasher safe" },
    ],
    stock: { state: "out" },
  },
];

export const hero = {
  title: "Home goods for the bedroom and table",
  lead: "Lamps, throws, cushions and tableware to make a home comfortable. Prices from $18.",
  secondary: { label: "See categories", href: "/#categories" },
  /** The large photograph. It links to this category. */
  feature: {
    category: "textiles" as CategoryId,
    name: "Cushions and bedding",
    image: {
      src: "/photos/photo-m61856012.jpg",
      alt: "Striped cushions on a white bed beside a wall lamp and a bright window",
      position: "40% 50%",
    } satisfies Photo,
  },
  /** The two beside it. The grid below the hero leaves these out. */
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
  details: [
    { term: "Standard delivery", value: "$8, free on orders of $150 or more" },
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
