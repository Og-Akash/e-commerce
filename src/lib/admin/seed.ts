/**
 * DUMMY DATA for the admin. Customers, couriers and orders are made up, and the
 * catalogue is copied from src/data/store.ts. Orders are dated back from the
 * moment the server first reads them, so the reports always have recent days.
 */
import { categories, products, shipping, countries } from "@/data/store";
import type {
  AdminCategory,
  AdminOrder,
  AdminProduct,
  Courier,
  DeliverySettings,
  OrderStatus,
} from "./types";

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

/** A small seeded generator, so each start gives the same shape of data. */
function randomFrom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const startingStock: Record<string, number> = {
  "ceramic-table-lamp": 24,
  "striped-throw": 18,
  "cup-and-saucer": 62,
  "cushion-pair": 15,
  "bowl-and-carafe": 4,
  "grey-duvet-set": 11,
};

const seedProducts = (): AdminProduct[] =>
  products.map((product) => ({
    id: product.id,
    name: product.name,
    categoryId: product.category,
    detail: product.detail,
    description: product.description,
    price: product.price,
    compareAt: product.compareAt,
    stock:
      product.stock.state === "out"
        ? 0
        : product.stock.state === "low"
          ? product.stock.left
          : (startingStock[product.id] ?? 20),
    status: "active",
    isNew: product.badge?.variant === "solid",
    image: { ...product.image },
    specs: product.specs.map((spec) => ({ ...spec })),
  }));

const seedCouriers = (): Courier[] => [
  {
    id: "sample-parcel",
    name: "Sample Parcel Co.",
    contactName: "Dispatch desk",
    phone: "",
    email: "dispatch@parcel.example",
    trackingUrl: "https://example.com/parcel?number={tracking}",
    methods: ["standard"],
    active: true,
  },
  {
    id: "demo-express",
    name: "Demo Express",
    contactName: "Account team",
    phone: "",
    email: "accounts@express.example",
    trackingUrl: "https://example.com/express?number={tracking}",
    methods: ["standard", "express"],
    active: true,
  },
  {
    id: "example-freight",
    name: "Example Freight",
    contactName: "",
    phone: "",
    email: "",
    trackingUrl: "",
    methods: ["standard"],
    active: false,
  },
];

const names = [
  "Alex Morgan", "Priya Nair", "Sam Okafor", "Jordan Lee", "Maria Santos",
  "Chen Wei", "Taylor Brooks", "Aisha Khan", "Noah Fischer", "Lucia Romano",
  "Ravi Mehta", "Emma Lindqvist", "Omar Haddad", "Grace Kim", "Daniel Novak",
  "Hana Sato", "Leo Martins", "Zoe Walker", "Arjun Das", "Nina Petrova",
];

function seedOrders(couriers: Courier[], now: number): AdminOrder[] {
  const random = randomFrom(2026);
  const pick = <T,>(list: readonly T[]) =>
    list[Math.floor(random() * list.length)];
  const sellable = products.filter((product) => product.stock.state !== "out");

  // 170 orders over the last 180 days, a little denser towards today
  const ages = Array.from(
    { length: 170 },
    () => Math.pow(random(), 1.15) * 180 * DAY,
  ).sort((a, b) => b - a);

  return ages.map((age, index) => {
    const name = pick(names);
    const items = [
      ...new Set(
        Array.from({ length: 1 + Math.floor(random() * 2.4) }, () =>
          pick(sellable),
        ),
      ),
    ].map((product) => ({
      id: product.id,
      name: product.name,
      variant: product.detail,
      image: { ...product.image },
      unitPrice: product.price,
      quantity: random() < 0.78 ? 1 : 2,
    }));
    const subtotal = items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );
    const method = shipping.methods[random() < 0.8 ? 0 : 1];
    const delivery =
      method.id === "standard" && subtotal >= shipping.freeFrom
        ? 0
        : method.price;

    const roll = random();
    const status: OrderStatus =
      roll < 0.06
        ? "cancelled"
        : age < 2 * DAY
          ? "processing"
          : age < 6 * DAY
            ? "shipped"
            : "delivered";

    const placed = now - age;
    const at = (offset: number) =>
      new Date(Math.min(placed + offset, now)).toISOString();
    const history: AdminOrder["history"] = [
      { status: "processing", at: at(0) },
    ];
    if (status === "cancelled") {
      history.push({ status, at: at(3 * HOUR) });
    } else if (status !== "processing") {
      history.push({ status: "shipped", at: at(26 * HOUR) });
      if (status === "delivered") {
        history.push({ status, at: at(4 * DAY) });
      }
    }

    const courier =
      method.id === "express" || random() < 0.35 ? couriers[1] : couriers[0];
    const trackingNumber = `TRK-${Math.floor(1000000 + random() * 9000000)}`;

    return {
      id: `SF-${104000 + index * 7}`,
      customer: {
        name,
        email: `${name.toLowerCase().replace(" ", ".")}@example.com`,
      },
      placedAt: at(0),
      status,
      items,
      subtotal,
      shipping: delivery,
      total: subtotal + delivery,
      deliveryMethod: method.id,
      address: {
        id: "order-address",
        name,
        line1: "Sample Street",
        line2: "",
        city: "Springfield",
        region: "Illinois",
        postcode: "00000",
        country: countries[0],
      },
      payment: "Test card ending 4242",
      shipment:
        status === "shipped" || status === "delivered"
          ? {
              courierId: courier.id,
              courierName: courier.name,
              trackingNumber,
              trackingUrl: courier.trackingUrl.replace(
                "{tracking}",
                trackingNumber,
              ),
            }
          : undefined,
      history,
    };
  });
}

export type Database = {
  categories: AdminCategory[];
  products: AdminProduct[];
  couriers: Courier[];
  orders: AdminOrder[];
  delivery: DeliverySettings;
};

export function seedDatabase(now: number): Database {
  const couriers = seedCouriers();
  return {
    categories: categories.map((category) => ({
      ...category,
      image: { ...category.image },
    })),
    products: seedProducts(),
    couriers,
    orders: seedOrders(couriers, now),
    delivery: {
      freeFrom: shipping.freeFrom,
      methods: shipping.methods.map((method) => ({ ...method })),
    },
  };
}
