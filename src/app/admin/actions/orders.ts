"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { formReader } from "@/lib/admin/forms";
import * as repository from "@/lib/admin/repository";
import type { ActionResult } from "@/lib/admin/types";
import { CATALOGUE_TAG } from "@/lib/server/catalogue";

function report(
  written: { id: string } | repository.Refusal,
  message: string,
): ActionResult {
  if ("error" in written) return { ok: false, message: written.error };
  revalidatePath("/admin", "layout");
  return { ok: true, message };
}

export async function shipOrder(
  id: string,
  data: FormData,
): Promise<ActionResult> {
  await requireAdmin();
  const form = formReader(data);
  const courierId = form.text("courierId", { required: "Choose a courier." });
  const trackingNumber = form.text("trackingNumber", {
    required: "Write the tracking number.",
    max: 60,
  });
  if (trackingNumber && !/^[\w\- ]+$/.test(trackingNumber)) {
    form.fail("trackingNumber", "Use letters, numbers, spaces and dashes.");
  }
  const failed = form.failure();
  if (failed) return failed;
  return report(
    await repository.shipOrder(String(id), courierId, trackingNumber),
    "Order marked as shipped.",
  );
}

export async function deliverOrder(id: string) {
  await requireAdmin();
  return report(
    await repository.deliverOrder(String(id)),
    "Order marked as delivered.",
  );
}

const UNREACHABLE =
  "Cashfree didn’t answer, so nothing was changed. Try again in a moment.";

export async function cancelOrder(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    const written = await repository.cancelOrder(String(id));
    // its stock is back in the shop
    if (!("error" in written)) updateTag(CATALOGUE_TAG);
    return report(written, "Order cancelled and its stock put back.");
  } catch (error) {
    console.error(`Couldn't cancel ${id}:`, (error as Error).message);
    return { ok: false, message: UNREACHABLE };
  }
}

export async function checkPayment(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    const written = await repository.checkPayment(String(id));
    updateTag(CATALOGUE_TAG);
    return report(written, "Checked with Cashfree.");
  } catch (error) {
    console.error(`Couldn't check ${id}:`, (error as Error).message);
    return { ok: false, message: UNREACHABLE };
  }
}

export async function markRefunded(id: string) {
  await requireAdmin();
  return report(
    await repository.markRefunded(String(id)),
    "Marked as refunded.",
  );
}
