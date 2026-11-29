"use client";

import { useLayoutEffect, useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextAreaField, TextField } from "@/components/ui/field";

type Errors = { name?: string; email?: string; message?: string };

export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState("");

  useLayoutEffect(() => () => setStatus(""), []);

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (key: string) => String(data.get(key)).trim();
    const found: Errors = {};
    if (!read("name")) found.name = "Write your name.";
    if (!/^\S+@\S+\.\S+$/.test(read("email"))) {
      found.email = "Write an email address with an @.";
    }
    if (!read("message")) found.message = "Write your message.";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      setStatus("");
      return;
    }
    // no mail service yet: never say a message was sent when it was not
    setStatus("This demo form isn’t connected, so your message was not sent.");
  }

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-5">
      <TextField label="Full name" name="name" autoComplete="name" error={errors.name} />
      <TextField label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
      <TextField label="Order number (optional)" name="order" />
      <TextAreaField label="Message" name="message" error={errors.message} />
      <Button type="submit" className="justify-self-start max-sm:w-full">
        Send message
      </Button>
      <p role="status" className="min-h-6">
        {status}
      </p>
    </form>
  );
}
