"use client";

import { useLayoutEffect, useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { renameUser, type User } from "@/lib/auth";
import { WithUser } from "./account-gate";

export const Details = () => (
  <WithUser>{(user) => <Content key={user.email} user={user} />}</WithUser>
);

function Content({ user }: { user: User }) {
  const [error, setError] = useState<string>();
  const [message, setMessage] = useState("");

  useLayoutEffect(() => () => setMessage(""), []);

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name")).trim();
    if (!name) {
      setError("Write your name.");
      setMessage("");
      return;
    }
    setError(undefined);
    renameUser(user.email, name);
    setMessage("Profile saved.");
  }

  return (
    <div className="grid gap-8">
      <h1 className="text-h2">Your profile</h1>
      <form noValidate onSubmit={onSubmit} className="grid max-w-md gap-5">
        <TextField
          label="Full name"
          name="name"
          autoComplete="name"
          defaultValue={user.name}
          error={error}
        />
        <TextField
          label="Email"
          type="email"
          value={user.email}
          disabled
          description="The email identifies your account in this demo."
        />
        <Button type="submit" className="justify-self-start max-sm:w-full">
          Save profile
        </Button>
        <p role="status" className="min-h-6 text-small">
          {message}
        </p>
      </form>
    </div>
  );
}
