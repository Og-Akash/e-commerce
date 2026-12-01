/**
 * Every read and write of admin data goes through this file.
 *
 * Each exported function checks the admin session before it touches anything.
 * Business rules (what may be deleted, which status may follow which) live here
 * too, next to the data. The database's own rules back them up.
 */
import "server-only";
import { countries } from "@/data/store";
import { isDuplicate, isStillReferenced } from "@/lib/server/db-errors";
import { abandonOrder, closeOrder, settlePayment } from "@/lib/server/orders";
import { photoColumns, photoOf, specsOf } from "@/lib/server/rows";
import { database } from "@/prisma/db";
import { requireAdmin } from "./auth";
import type {
  AdminCategory,
  AdminOrder,
  AdminProduct,
  Courier,
  DeliverySettings,
} from "./types";

async function open() {
  await requireAdmin();
  return database();
}

/** A refused write: the message is shown to the admin as it is. */
export type Refusal = { error: string };
type Written = { id: string } | Refusal;

const gone: Refusal = { error: "That record no longer exists." };

/** A slug from the name that no row has yet. It never changes afterwards. */
async function newId(
  name: string,
  taken: (id: string) => Promise<unknown>,
) {
  const base =
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "item";
  let id = base;
  // "new" is a route of its own
  for (let n = 2; id === "new" || (await taken(id)); n++) id = `${base}-${n}`;
  return id;
}

/* Products */

type ProductRow = NonNullable<
  Awaited<
    ReturnType<ReturnType<typeof database>["orm"]["public"]["Product"]["first"]>
  >
>;

const toProduct = (row: ProductRow): AdminProduct => ({
  id: row.id,
  name: row.name,
  categoryId: row.categoryId,
  detail: row.detail,
  description: row.description,
  price: row.price,
  compareAt: row.compareAt ?? undefined,
  stock: row.stock,
  status: row.status,
  isNew: row.isNew,
  image: photoOf(row),
  specs: specsOf(row.specs),
});

/** Newest first. */
export async function listProducts() {
  const db = await open();
  const rows = await db.orm.public.Product.orderBy([
    (p) => p.createdAt.desc(),
    (p) => p.id.asc(),
  ]).all();
  return rows.map(toProduct);
}

export async function getProduct(id: string) {
  const db = await open();
  const row = await db.orm.public.Product.first({ id });
  return row ? toProduct(row) : undefined;
}

/** Creates the product when `id` is null, otherwise replaces it. */
export async function saveProduct(
  id: string | null,
  values: Omit<AdminProduct, "id">,
): Promise<Written> {
  const { Product } = (await open()).orm.public;
  const { image, compareAt, ...rest } = values;
  const columns = {
    ...rest,
    ...photoColumns(image),
    compareAt: compareAt ?? null,
  };
  try {
    if (id === null) {
      const created = await newId(values.name, (candidate) =>
        Product.first({ id: candidate }),
      );
      await Product.create({ id: created, ...columns });
      return { id: created };
    }
    const updated = await Product.where({ id }).update(columns);
    return updated ? { id } : gone;
  } catch (error) {
    if (isStillReferenced(error)) {
      return { error: "That category no longer exists." };
    }
    if (isDuplicate(error)) {
      return { error: "Another product was just added with this name. Try again." };
    }
    throw error;
  }
}

/** Past orders keep their own copy of what was bought. */
export async function deleteProduct(id: string): Promise<Written> {
  const db = await open();
  const deleted = await db.orm.public.Product.where({ id }).delete();
  return deleted ? { id } : gone;
}

/* Categories */

type CategoryRow = NonNullable<
  Awaited<
    ReturnType<ReturnType<typeof database>["orm"]["public"]["Category"]["first"]>
  >
>;

const toCategory = (row: CategoryRow): AdminCategory => ({
  id: row.id,
  name: row.name,
  description: row.description,
  image: photoOf(row),
});

export async function listCategories() {
  const db = await open();
  const rows = await db.orm.public.Category.orderBy([
    (c) => c.createdAt.asc(),
    (c) => c.id.asc(),
  ]).all();
  return rows.map(toCategory);
}

export async function getCategory(id: string) {
  const db = await open();
  const row = await db.orm.public.Category.first({ id });
  return row ? toCategory(row) : undefined;
}

export async function saveCategory(
  id: string | null,
  values: Omit<AdminCategory, "id">,
): Promise<Written> {
  const { Category } = (await open()).orm.public;
  const columns = {
    name: values.name,
    description: values.description,
    ...photoColumns(values.image),
  };
  try {
    if (id === null) {
      const created = await newId(values.name, (candidate) =>
        Category.first({ id: candidate }),
      );
      await Category.create({ id: created, ...columns });
      return { id: created };
    }
    const updated = await Category.where({ id }).update(columns);
    return updated ? { id } : gone;
  } catch (error) {
    // names are unique whatever their case
    if (isDuplicate(error)) return { error: "A category with this name exists." };
    throw error;
  }
}

export async function deleteCategory(id: string): Promise<Written> {
  const { Category, Product } = (await open()).orm.public;
  const used = (await Product.where({ categoryId: id }).select("id").all())
    .length;
  const inUse = (count: number) => ({
    error: `Move or delete its ${count} ${count === 1 ? "product" : "products"} first.`,
  });
  if (used > 0) return inUse(used);
  try {
    const deleted = await Category.where({ id }).delete();
    return deleted ? { id } : gone;
  } catch (error) {
    // a product was added a moment ago
    if (isStillReferenced(error)) return inUse(1);
    throw error;
  }
}

/**
 * Whether anything still shows this picture. Past orders count: deleting their
 * pictures would break them.
 */
export async function isImageUsed(src: string) {
  const { Product, Category, OrderItem } = (await open()).orm.public;
  const found = await Promise.all([
    Product.where({ imageSrc: src }).select("id").first(),
    Category.where({ imageSrc: src }).select("id").first(),
    OrderItem.where({ imageSrc: src }).select("id").first(),
  ]);
  return found.some(Boolean);
}

/* Couriers */

type CourierRow = NonNullable<
  Awaited<
    ReturnType<ReturnType<typeof database>["orm"]["public"]["Courier"]["first"]>
  >
>;

const toCourier = (row: CourierRow): Courier => ({
  id: row.id,
  name: row.name,
  contactName: row.contactName,
  phone: row.phone,
  email: row.email,
  trackingUrl: row.trackingUrl,
  methods: [...row.methods],
  active: row.active,
});

export async function listCouriers() {
  const db = await open();
  const rows = await db.orm.public.Courier.orderBy([
    (c) => c.createdAt.asc(),
    (c) => c.id.asc(),
  ]).all();
  return rows.map(toCourier);
}

export async function getCourier(id: string) {
  const db = await open();
  const row = await db.orm.public.Courier.first({ id });
  return row ? toCourier(row) : undefined;
}

export async function saveCourier(
  id: string | null,
  values: Omit<Courier, "id">,
): Promise<Written> {
  const { Courier } = (await open()).orm.public;
  try {
    if (id === null) {
      const created = await newId(values.name, (candidate) =>
        Courier.first({ id: candidate }),
      );
      await Courier.create({ id: created, ...values });
      return { id: created };
    }
    const updated = await Courier.where({ id }).update(values);
    return updated ? { id } : gone;
  } catch (error) {
    if (isDuplicate(error)) return { error: "A courier with this name exists." };
    throw error;
  }
}

export async function deleteCourier(id: string): Promise<Written> {
  const db = await open();
  try {
    const deleted = await db.orm.public.Courier.where({ id }).delete();
    return deleted ? { id } : gone;
  } catch (error) {
    if (isStillReferenced(error)) {
      return {
        error:
          "This courier has shipped orders. Make it inactive instead of deleting it.",
      };
    }
    throw error;
  }
}

/* Orders */

async function readOrders(id?: string): Promise<AdminOrder[]> {
  const db = await open();
  const orders = id
    ? db.orm.public.Order.where({ id })
    : db.orm.public.Order;
  const rows = await orders
    .include("items", (items) => items.orderBy((i) => i.id.asc()))
    .include("events", (events) =>
      events.orderBy([(e) => e.at.asc(), (e) => e.id.asc()]),
    )
    .orderBy((o) => o.placedAt.desc())
    .all();

  return rows.map((row) => ({
    id: row.id,
    customer: {
      name: row.customerName,
      email: row.customerEmail,
      phone: row.customerPhone,
    },
    placedAt: row.placedAt.toISOString(),
    status: row.status,
    items: row.items.map((item) => ({
      id: item.productId,
      name: item.name,
      variant: item.variant,
      image: photoOf(item),
      unitPrice: item.unitPrice,
      quantity: item.quantity,
    })),
    subtotal: row.subtotal,
    shipping: row.shipping,
    total: row.total,
    deliveryMethod: row.deliveryMethod,
    address: {
      id: "order-address",
      name: row.addressName,
      line1: row.addressLine1,
      line2: row.addressLine2,
      city: row.city,
      region: row.region,
      postcode: row.postcode,
      country: row.country || countries[0],
    },
    payment: row.payment,
    paymentStatus: row.paymentStatus,
    paymentRef: row.paymentRef ?? undefined,
    // the database keeps these four all set or all empty
    shipment: row.courierId
      ? {
          courierId: row.courierId,
          courierName: row.courierName!,
          trackingNumber: row.trackingNumber!,
          trackingUrl: row.trackingUrl!,
        }
      : undefined,
    history: row.events.map((event) => ({
      status: event.status,
      at: event.at.toISOString(),
    })),
  }));
}

/** Newest first. */
export const listOrders = () => readOrders();

export const getOrder = async (id: string) =>
  (await readOrders(id)).at(0);

/** processing → shipped */
export async function shipOrder(
  id: string,
  courierId: string,
  trackingNumber: string,
): Promise<Written> {
  const db = await open();
  return db.transaction(async (tx): Promise<Written> => {
    const { Order, Courier, OrderEvent } = tx.orm.public;
    // locked, so two admins can't both move the same order
    const order = await Order.where({ id }).forUpdate().first();
    if (order?.status !== "processing") {
      return { error: "Only an order that is processing can be shipped." };
    }
    if (order.paymentStatus !== "paid") {
      return { error: "This order isn’t paid, so it can’t be shipped." };
    }
    const courier = await Courier.first({ id: courierId });
    if (!courier?.active || !courier.methods.includes(order.deliveryMethod)) {
      return { error: "That courier can’t take this order." };
    }
    await Order.where({ id }).update({
      status: "shipped",
      courierId,
      courierName: courier.name,
      trackingNumber,
      trackingUrl: courier.trackingUrl.replace(
        "{tracking}",
        encodeURIComponent(trackingNumber),
      ),
    });
    await OrderEvent.create({ orderId: id, status: "shipped" });
    return { id };
  });
}

/** shipped → delivered */
export async function deliverOrder(id: string): Promise<Written> {
  const db = await open();
  return db.transaction(async (tx): Promise<Written> => {
    const { Order, OrderEvent } = tx.orm.public;
    const order = await Order.where({ id }).forUpdate().first();
    if (order?.status !== "shipped") {
      return { error: "Only a shipped order can be marked as delivered." };
    }
    await Order.where({ id }).update({ status: "delivered" });
    await OrderEvent.create({ orderId: id, status: "delivered" });
    return { id };
  });
}

/**
 * processing → cancelled, and the stock goes back. An unpaid order is first
 * closed at Cashfree; a paid one is marked as owing a refund.
 */
export async function cancelOrder(id: string): Promise<Written> {
  const db = await open();
  const order = await db.orm.public.Order.first({ id });
  const done =
    order?.paymentStatus === "pending"
      ? await abandonOrder(id)
      : await closeOrder(id);
  return done
    ? { id }
    : {
        error:
          "Only an order that is processing can be cancelled. If it was just paid, reload and check it.",
      };
}

/** Asks Cashfree about an unpaid order. */
export async function checkPayment(id: string): Promise<Written> {
  await open();
  await settlePayment(id);
  return { id };
}

/** After the money has been returned from Cashfree's dashboard. */
export async function markRefunded(id: string): Promise<Written> {
  const db = await open();
  return db.transaction(async (tx): Promise<Written> => {
    const { Order } = tx.orm.public;
    const order = await Order.where({ id }).forUpdate().first();
    if (order?.paymentStatus !== "refund_due") {
      return { error: "No refund is due on this order." };
    }
    await Order.where({ id }).update({ paymentStatus: "refunded" });
    return { id };
  });
}

/* Delivery settings */

export async function getDeliverySettings(): Promise<DeliverySettings> {
  const { DeliverySettings, DeliveryMethod } = (await open()).orm.public;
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

export async function saveDeliverySettings(values: DeliverySettings) {
  const db = await open();
  await db.transaction(async (tx) => {
    const { DeliverySettings, DeliveryMethod } = tx.orm.public;
    await DeliverySettings.where({ id: 1 }).update({
      freeFrom: values.freeFrom,
    });
    for (const method of values.methods) {
      await DeliveryMethod.where({ id: method.id }).update({
        time: method.time,
        price: method.price,
      });
    }
  });
}
