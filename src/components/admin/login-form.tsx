"use client";

import { signInAdmin } from "@/app/admin/actions/auth";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { FormStatus } from "./form-parts";
import { useServerForm } from "./use-server-form";

export function AdminLoginForm({ next }: { next: string }) {
  const { formRef, statusRef, result, pending, submit } = useServerForm();
  const errors = result?.errors ?? {};
  return (
    // `action` covers a submit before the page is interactive, and keeps the
    // password out of the address
    <form
      ref={formRef}
      action={async (data) => void (await signInAdmin(data))}
      onSubmit={submit(signInAdmin)}
      noValidate
      className="grid gap-5"
    >
      <input type="hidden" name="next" value={next} />
      <TextField
        label="Admin email"
        name="email"
        type="email"
        autoComplete="username"
        error={errors.email}
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        error={errors.password}
      />
      <FormStatus result={result} ref={statusRef} />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
}
