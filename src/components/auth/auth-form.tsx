"use client";

import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLayoutEffect, useRef, useState, type SubmitEvent } from "react";
import { PageLoading } from "@/components/store/page-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { registerCustomer, signInCustomer } from "@/app/actions/account";
import { safeNext, useAuthReady, useUser } from "@/lib/auth";
import {
  isEmail,
  nameProblem,
  normaliseEmail,
  passwordProblem,
  PASSWORD_MIN,
} from "@/lib/credentials";
import { useHydrated } from "@/lib/persisted";

type Errors = Partial<Record<string, string>>;

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const registering = mode === "register";
  const nextParam = useSearchParams().get("next");
  const next = safeNext(nextParam);
  const hydrated = useHydrated();
  const ready = useAuthReady();
  const user = useUser();
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [pending, setPending] = useState(false);

  // the page is hidden, not unmounted, when the visitor leaves: clear it
  useLayoutEffect(
    () => () => {
      form.current?.reset();
      setErrors({});
      setFailure("");
      setPending(false);
    },
    [],
  );

  if (!hydrated || !ready) return <PageLoading />;

  if (user) {
    return (
      <div className="grid justify-items-start gap-4">
        <p>
          You are signed in as <span className="font-medium">{user.email}</span>.
        </p>
        <Link href={next} className={buttonVariants()}>
          Continue
        </Link>
      </div>
    );
  }

  function show(element: HTMLFormElement, found: Errors) {
    setErrors(found);
    const first = Object.keys(found)[0];
    element.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
  }

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const element = event.currentTarget;
    const data = new FormData(element);
    const password = String(data.get("password"));
    const found: Errors = {};
    // the server checks all of this again
    const badName = registering
      ? nameProblem(String(data.get("name")).trim())
      : undefined;
    if (badName) found.name = badName;
    if (!isEmail(normaliseEmail(String(data.get("email"))))) {
      found.email = "Write an email address with an @.";
    }
    const badPassword = registering
      ? passwordProblem(password)
      : password
        ? undefined
        : "Write your password.";
    if (badPassword) found.password = badPassword;

    setFailure("");
    if (Object.keys(found).length > 0) return show(element, found);
    setErrors({});
    setPending(true);
    try {
      const result = await (registering ? registerCustomer : signInCustomer)(
        data,
      );
      if (result.ok) {
        // a full load, so every part of the page reads the new session
        window.location.assign(next);
        return;
      }
      show(element, result.errors ?? {});
      setFailure(result.message ?? "");
    } catch {
      setFailure("That didn’t go through. Check your connection and try again.");
    }
    setPending(false);
  }

  const suffix = nextParam ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <div className="grid gap-6">
      <form
        ref={form}
        method="post"
        noValidate
        onSubmit={onSubmit}
        className="grid gap-5"
      >
        {registering ? (
          <TextField
            label="Full name"
            name="name"
            autoComplete="name"
            error={errors.name}
          />
        ) : null}
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          error={errors.email}
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete={registering ? "new-password" : "current-password"}
          description={
            registering ? `${PASSWORD_MIN} characters or more.` : undefined
          }
          error={errors.password}
        />
        <p role="alert" className="empty:hidden">
          {failure ? (
            <span className="flex items-start gap-2 font-medium text-destructive">
              <CircleAlert aria-hidden className="mt-1 size-5 shrink-0" />
              {failure}
            </span>
          ) : null}
        </p>
        <Button type="submit" size="lg" disabled={pending}>
          {registering
            ? pending
              ? "Creating account"
              : "Create account"
            : pending
              ? "Signing in"
              : "Sign in"}
        </Button>
      </form>
      <p>
        {registering ? "Already have an account? " : "New here? "}
        <Link
          href={`${registering ? "/login" : "/register"}${suffix}`}
          className="underline underline-offset-4"
        >
          {registering ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
