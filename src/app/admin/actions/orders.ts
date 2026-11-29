"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { formReader } from "@/lib/admin/forms";
import * as repository from "@/lib/admin/repository";
import type { ActionResult } from "@/lib/admin/types";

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

export async function cancelOrder(id: string) {
  await requireAdmin();
  return report(await repository.cancelOrder(String(id)), "Order cancelled.");
}
