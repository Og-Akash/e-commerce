"use client";

import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";

export function Newsletter() {
  const [error, setError] = useState<string>();
  const [status, setStatus] = useState("");

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem(
      "email",
    ) as HTMLInputElement;
    if (!/^\S+@\S+\.\S+$/.test(input.value.trim())) {
      setError("Write an email address with an @.");
      setStatus("");
      input.focus();
      return;
    }
    setError(undefined);
    // no mailing service yet: never report a signup that did not happen
    setStatus("Signup isn’t connected yet, so nothing was sent.");
  }

  return (
    <form noValidate onSubmit={onSubmit} className="grid content-start gap-3">
      <TextField
        label="Email for new arrivals"
        name="email"
        type="email"
        autoComplete="email"
        error={error}
      />
      <Button type="submit" variant="secondary" className="justify-self-start max-sm:w-full">
        Subscribe
      </Button>
      <p role="status" className="min-h-6 text-small">
        {status}
      </p>
    </form>
  );
}
