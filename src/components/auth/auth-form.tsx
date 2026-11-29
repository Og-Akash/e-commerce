"use client";

import { FlaskConical } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLayoutEffect, useRef, useState, type SubmitEvent } from "react";
import { PageLoading } from "@/components/store/page-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { demoUser, register, safeNext, signIn, useUser } from "@/lib/auth";
import { useHydrated } from "@/lib/persisted";

type Errors = { name?: string; email?: string; password?: string };

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const registering = mode === "register";
  const router = useRouter();
  const nextParam = useSearchParams().get("next");
  const next = safeNext(nextParam);
  const hydrated = useHydrated();
  const user = useUser();
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [leaving, setLeaving] = useState(false);

  // the page is hidden, not unmounted, when the visitor leaves: clear it
  useLayoutEffect(
    () => () => {
      form.current?.reset();
      setErrors({});
      setLeaving(false);
    },
    [],
  );

  if (!hydrated || leaving) return <PageLoading />;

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

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const data = new FormData(element);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email")).trim();
    const found: Errors = {};
    if (registering && !name) found.name = "Write your name.";
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      found.email = "Write an email address with an @.";
    }
    // only its length is looked at; it is never stored or sent
    if (String(data.get("password")).length < 8) {
      found.password = "Write at least 8 characters. Any will do.";
    }

    if (Object.keys(found).length === 0) {
      const done = registering ? register({ name, email }) : signIn(email);
      if (done) {
        setLeaving(true);
        router.replace(next);
        return;
      }
      found.email = registering
        ? "An account with this email exists. Sign in instead."
        : "No account has this email. Create one, or use the demo account.";
    }

    setErrors(found);
    const first = Object.keys(found)[0];
    element.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
  }

  const suffix = nextParam ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <div className="grid gap-6">
      <p className="flex items-start gap-3 rounded-xl border border-border-strong p-4">
        <FlaskConical aria-hidden className="mt-1 size-5 shrink-0" />
        <span>
          <strong className="font-medium">This is a demo sign-in.</strong> No
          password is checked or saved. Don’t type one you use anywhere else.
        </span>
      </p>
      <form ref={form} noValidate onSubmit={onSubmit} className="grid gap-5">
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
          autoComplete="off"
          error={errors.email}
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="off"
          description="Any 8 characters or more."
          error={errors.password}
        />
        <Button type="submit" size="lg">
          {registering ? "Create account" : "Sign in"}
        </Button>
        {registering ? null : (
          <Button
            variant="secondary"
            size="lg"
            onClick={() => {
              const fields = form.current!.elements;
              (fields.namedItem("email") as HTMLInputElement).value =
                demoUser.email;
              (fields.namedItem("password") as HTMLInputElement).value =
                "demo-password";
              setErrors({});
            }}
          >
            Fill in the demo account
          </Button>
        )}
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
