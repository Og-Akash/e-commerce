"use server";

/**
 * Products, categories, couriers and settings. Every export here can be posted
 * to directly, so each one checks the session before anything else.
 */
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { formReader } from "@/lib/admin/forms";
import {
  pictureProblem,
  readPicture,
  removeIfUnused,
  writeWithPicture,
} from "@/lib/admin/pictures";
import * as repository from "@/lib/admin/repository";
import type { ActionResult, ShippingId } from "@/lib/admin/types";
import { CATALOGUE_TAG } from "@/lib/server/catalogue";

/** The shop shows a change on its next request. */
function refresh() {
  updateTag(CATALOGUE_TAG);
  revalidatePath("/admin", "layout");
}

/** After a create or delete, go back to the list. After an edit, stay. */
function finish(section: string, id: string | null, notice: string) {
  refresh();
  if (id === null) redirect(`/admin/${section}?notice=${notice}`);
  return { ok: true, message: "Changes saved." };
}

const asId = (id: unknown) => (typeof id === "string" ? id : null);

export async function saveProduct(
  id: string | null,
  data: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const form = formReader(data);

  const name = form.text("name", { required: "Write the product name." });
  const categoryId = form.text("categoryId", { required: "Choose a category." });
  const detail = form.text("detail", { required: "Write a short detail." });
  const description = form.text("description", {
    required: "Write a description.",
    max: 1000,
  });
  const price = form.money("price")!;
  const compareAt = form.money("compareAt", { optional: true });
  if (price <= 0) form.fail("price", "Write a price above 0.");
  if (compareAt !== undefined && compareAt <= price) {
    form.fail("compareAt", "Make this higher than the price, or leave it empty.");
  }
  const stock = form.count("stock");
  const status = form.value("status") === "active" ? "active" : "draft";
  const current = asId(id) ? await repository.getProduct(asId(id)!) : undefined;
  if (asId(id) && !current) return { ok: false, message: "That record no longer exists." };
  const picture = await readPicture(form, data, current?.image);

  const lines = form
    .text("specs", { max: 1000 })
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const specs = lines.map((line) => {
    const colon = line.indexOf(":");
    const term = line.slice(0, Math.max(colon, 0)).trim();
    const value = line.slice(colon + 1).trim();
    if (!term || !value) {
      form.fail("specs", "Write each line as Name: value.");
    }
    return { term, value };
  });
  if (new Set(specs.map((spec) => spec.term)).size !== specs.length) {
    form.fail("specs", "Use each name once.");
  }

  const failed = form.failure();
  if (failed || !picture) return failed ?? pictureProblem;

  const written = await writeWithPicture(
    "products",
    picture,
    current?.image,
    (image) =>
      repository.saveProduct(asId(id), {
        name,
        categoryId,
        detail,
        description,
        price,
        compareAt,
        stock,
        status,
        isNew: data.get("isNew") === "on",
        image,
        specs,
      }),
  );
  if ("error" in written) return { ok: false, message: written.error };
  return finish("products", asId(id), "created");
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  await requireAdmin();
  const current = await repository.getProduct(String(id));
  const written = await repository.deleteProduct(String(id));
  if ("error" in written) return { ok: false, message: written.error };
  if (current) await removeIfUnused(current.image.src);
  return finish("products", null, "deleted");
}

export async function saveCategory(
  id: string | null,
  data: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const form = formReader(data);
  const name = form.text("name", {
    required: "Write the category name.",
    max: 60,
  });
  const description = form.text("description", {
    required: "Write a short description.",
    max: 200,
  });
  const current = asId(id) ? await repository.getCategory(asId(id)!) : undefined;
  if (asId(id) && !current) return { ok: false, message: "That record no longer exists." };
  const picture = await readPicture(form, data, current?.image);

  const failed = form.failure();
  if (failed || !picture) return failed ?? pictureProblem;

  const written = await writeWithPicture(
    "categories",
    picture,
    current?.image,
    (image) => repository.saveCategory(asId(id), { name, description, image }),
  );
  if ("error" in written) {
    return { ok: false, message: written.error };
  }
  return finish("categories", asId(id), "created");
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  await requireAdmin();
  const current = await repository.getCategory(String(id));
  const written = await repository.deleteCategory(String(id));
  if ("error" in written) return { ok: false, message: written.error };
  if (current) await removeIfUnused(current.image.src);
  return finish("categories", null, "deleted");
}

const methodIds: ShippingId[] = ["standard", "express"];

export async function saveCourier(
  id: string | null,
  data: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const form = formReader(data);
  const name = form.text("name", {
    required: "Write the courier name.",
    max: 60,
  });
  const contactName = form.text("contactName");
  const phone = form.text("phone", { max: 30 });
  const email = form.text("email");
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    form.fail("email", "Write an email address with an @, or leave it empty.");
  }
  const trackingUrl = form.text("trackingUrl", { max: 300 });
  // https only: this becomes a link, so no other kind of address is accepted
  if (
    trackingUrl &&
    !(/^https:\/\/[^\s/]+\.[^\s]+$/.test(trackingUrl) &&
      trackingUrl.includes("{tracking}"))
  ) {
    form.fail(
      "trackingUrl",
      "Start with https:// and put {tracking} where the number goes.",
    );
  }
  const chosen = data.getAll("methods");
  const methods = methodIds.filter((method) => chosen.includes(method));
  if (methods.length === 0) {
    form.fail("methods", "Choose at least one delivery method.");
  }

  const failed = form.failure();
  if (failed) return failed;

  const written = await repository.saveCourier(asId(id), {
    name,
    contactName,
    phone,
    email,
    trackingUrl,
    methods,
    active: data.get("active") === "on",
  });
  if ("error" in written) return { ok: false, message: written.error };
  return finish("couriers", asId(id), "created");
}

export async function deleteCourier(id: string): Promise<ActionResult> {
  await requireAdmin();
  const written = await repository.deleteCourier(String(id));
  if ("error" in written) return { ok: false, message: written.error };
  return finish("couriers", null, "deleted");
}

export async function saveDeliverySettings(
  data: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const current = await repository.getDeliverySettings();
  const form = formReader(data);
  const freeFrom = form.money("freeFrom")!;
  const methods = current.methods.map((method) => ({
    id: method.id,
    name: method.name,
    price: form.money(`${method.id}Price`)!,
    time: form.text(`${method.id}Time`, {
      required: "Write how long it takes.",
      max: 60,
    }),
  }));

  const failed = form.failure();
  if (failed) return failed;

  await repository.saveDeliverySettings({ freeFrom, methods });
  refresh();
  return { ok: true, message: "Changes saved." };
}
