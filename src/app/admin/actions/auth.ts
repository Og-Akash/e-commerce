"use server";

import { redirect } from "next/navigation";
import { signOut } from "@/auth";
import { safeAdminPath } from "@/lib/admin/paths";
import type { ActionResult } from "@/lib/admin/types";
import { passwordSignIn } from "@/lib/server/sign-in";

export async function signInAdmin(data: FormData): Promise<ActionResult> {
  const email = String(data.get("email") ?? "").trim();
  const password = String(data.get("password") ?? "");
  const errors: Record<string, string> = {};
  if (!email) errors.email = "Write the admin email.";
  if (!password) errors.password = "Write the admin password.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const failure = await passwordSignIn(email, password, "admin");
  if (failure) return { ok: false, message: failure };
  redirect(safeAdminPath(data.get("next")));
}

export async function signOutAdmin() {
  await signOut({ redirect: false });
}
