"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { endSession, startSession } from "@/lib/admin/auth";
import { safeAdminPath } from "@/lib/admin/session";
import { clearAttempts, takeAttempt } from "@/lib/admin/throttle";
import type { ActionResult } from "@/lib/admin/types";

export async function signInAdmin(data: FormData): Promise<ActionResult> {
  const email = String(data.get("email") ?? "").trim();
  const password = String(data.get("password") ?? "");
  const errors: Record<string, string> = {};
  if (!email) errors.email = "Write the admin email.";
  if (!password) errors.password = "Write the admin password.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const client =
    (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!takeAttempt(client)) {
    return {
      ok: false,
      message: "Too many attempts. Wait 15 minutes, then try again.",
    };
  }
  if (!(await startSession(email, password))) {
    // one message for both, so it never confirms which email is the admin's
    return { ok: false, message: "That email and password don’t match." };
  }
  clearAttempts(client);
  redirect(safeAdminPath(data.get("next")));
}

export async function signOutAdmin() {
  await endSession();
}
