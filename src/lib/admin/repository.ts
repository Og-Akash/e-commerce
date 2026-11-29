/**
 * Every read and write of admin data goes through this file. For now it keeps
 * everything in the server's memory, so changes are lost on restart and are not
 * shared between instances. To add the database, rewrite the bodies here and
 * keep the signatures; pages and actions do not need to change.
 *
 * Each exported function checks the admin session before it touches anything.
 * Business rules (what may be deleted, which status may follow which) live here
 * too, next to the data, where a database transaction can hold them.
 */
import "server-only";
import { requireAdmin } from "./auth";
import { seedDatabase, type Database } from "./seed";
import type {
  AdminCategory,
  AdminOrder,
  AdminProduct,
  Courier,
  DeliverySettings,
} from "./types";

// on globalThis so that a hot reload in development keeps the data
const holder = globalThis as typeof globalThis & { adminData?: Database };

async function open(): Promise<Database> {
  await requireAdmin();
  return (holder.adminData ??= seedDatabase(Date.now()));
}

/** Callers get copies, so nothing changes except through a write below. */
const copy = <T>(value: T): T => structuredClone(value);

/** A refused write: the message is shown to the admin as it is. */
export type Refusal = { error: string };
type Written = { id: string } | Refusal;

function newId(name: string, taken: { id: string }[]) {
  const base =
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "item";
  let id = base;
  // "new" is a route of its own
  for (let n = 2; id === "new" || taken.some((other) => other.id === id); n++) {
    id = `${base}-${n}`;
  }
  return id;
}

const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Creates the record when `id` is null, otherwise replaces it. */
function upsert<T extends { id: string; name: string }>(
  list: T[],
  id: string | null,
  values: Omit<T, "id">,
): Written {
  if (id === null) {
    const created = { ...values, id: newId(values.name, list) } as T;
    list.push(created);
    return { id: created.id };
  }
  const index = list.findIndex((item) => item.id === id);
  if (index === -1) return { error: "That record no longer exists." };
  list[index] = { ...values, id } as T;
  return { id };
}

function remove<T extends { id: string }>(list: T[], id: string): Written {
  const index = list.findIndex((item) => item.id === id);
  if (index === -1) return { error: "That record no longer exists." };
  list.splice(index, 1);
  return { id };
}

/* Products */

export const listProducts = async () => copy((await open()).products);

export const getProduct = async (id: string) =>
  copy((await open()).products.find((product) => product.id === id));

export async function saveProduct(
  id: string | null,
  values: Omit<AdminProduct, "id">,
) {
  const data = await open();
  if (!data.categories.some((category) => category.id === values.categoryId)) {
    return { error: "That category no longer exists." };
  }
  return upsert(data.products, id, values);
}

export const deleteProduct = async (id: string) =>
  remove((await open()).products, id);

/* Categories */

export const listCategories = async () => copy((await open()).categories);

export const getCategory = async (id: string) =>
  copy((await open()).categories.find((category) => category.id === id));

export async function saveCategory(
  id: string | null,
  values: Omit<AdminCategory, "id">,
): Promise<Written> {
  const { categories } = await open();
  if (categories.some((c) => c.id !== id && sameName(c.name, values.name))) {
    return { error: "A category with this name exists." };
  }
  return upsert(categories, id, values);
}

export async function deleteCategory(id: string): Promise<Written> {
  const data = await open();
  const used = data.products.filter((p) => p.categoryId === id).length;
  if (used > 0) {
    return {
      error: `Move or delete its ${used} ${used === 1 ? "product" : "products"} first.`,
    };
  }
  return remove(data.categories, id);
}

/* Couriers */

export const listCouriers = async () => copy((await open()).couriers);

export const getCourier = async (id: string) =>
  copy((await open()).couriers.find((courier) => courier.id === id));

export async function saveCourier(
  id: string | null,
  values: Omit<Courier, "id">,
): Promise<Written> {
  const { couriers } = await open();
  if (couriers.some((c) => c.id !== id && sameName(c.name, values.name))) {
    return { error: "A courier with this name exists." };
  }
  return upsert(couriers, id, values);
}

export async function deleteCourier(id: string): Promise<Written> {
  const data = await open();
  if (data.orders.some((order) => order.shipment?.courierId === id)) {
    return {
      error:
        "This courier has shipped orders. Make it inactive instead of deleting it.",
    };
  }
  return remove(data.couriers, id);
}

/* Orders */

export const listOrders = async () =>
  copy((await open()).orders).sort((a, b) =>
    b.placedAt.localeCompare(a.placedAt),
  );

export const getOrder = async (id: string) =>
  copy((await open()).orders.find((order) => order.id === id));

function move(order: AdminOrder, status: AdminOrder["status"]) {
  order.status = status;
  order.history.push({ status, at: new Date().toISOString() });
}

/** processing → shipped */
export async function shipOrder(
  id: string,
  courierId: string,
  trackingNumber: string,
): Promise<Written> {
  const data = await open();
  const order = data.orders.find((o) => o.id === id);
  if (order?.status !== "processing") {
    return { error: "Only an order that is processing can be shipped." };
  }
  const courier = data.couriers.find((c) => c.id === courierId);
  if (!courier?.active || !courier.methods.includes(order.deliveryMethod)) {
    return { error: "That courier can’t take this order." };
  }
  order.shipment = {
    courierId,
    courierName: courier.name,
    trackingNumber,
    trackingUrl: courier.trackingUrl.replace(
      "{tracking}",
      encodeURIComponent(trackingNumber),
    ),
  };
  move(order, "shipped");
  return { id };
}

/** shipped → delivered */
export async function deliverOrder(id: string): Promise<Written> {
  const order = (await open()).orders.find((o) => o.id === id);
  if (order?.status !== "shipped") {
    return { error: "Only a shipped order can be marked as delivered." };
  }
  move(order, "delivered");
  return { id };
}

/** processing → cancelled */
export async function cancelOrder(id: string): Promise<Written> {
  const order = (await open()).orders.find((o) => o.id === id);
  if (order?.status !== "processing") {
    return { error: "Only an order that is processing can be cancelled." };
  }
  move(order, "cancelled");
  return { id };
}

/* Delivery settings */

export const getDeliverySettings = async () => copy((await open()).delivery);

export async function saveDeliverySettings(values: DeliverySettings) {
  (await open()).delivery = copy(values);
}
