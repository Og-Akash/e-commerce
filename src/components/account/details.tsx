"use client";

import { useSession } from "next-auth/react";
import { useLayoutEffect, useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { updateProfile } from "@/app/actions/account";
import type { User } from "@/lib/auth";
import { avatarBySrc } from "@/lib/avatars";
import { WithUser } from "./account-gate";
import { AvatarPicker } from "./avatar-picker";

export const Details = () => (
  <WithUser>{(user) => <Content key={user.email} user={user} />}</WithUser>
);

function Content({ user }: { user: User }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  // set only once another picture is picked
  const [picked, setPicked] = useState<string>();
  const avatar = picked ?? avatarBySrc(user.avatar)?.id ?? "";
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const { update } = useSession();

  // leaving the page drops the message and any picture that wasn't saved
  useLayoutEffect(
    () => () => {
      setMessage("");
      setPicked(undefined);
    },
    [],
  );

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const name = String(new FormData(event.currentTarget).get("name")).trim();
    setPending(true);
    setMessage("");
    try {
      const result = await updateProfile(name, avatar);
      setErrors(result.errors ?? {});
      setMessage(result.message ?? "");
      // reads the session again, so the changes show everywhere
      if (result.ok) await update();
    } catch {
      setMessage("That didn’t go through. Try again.");
    }
    setPending(false);
  }

  return (
    <div className="grid gap-8">
      <h1 className="text-h2">Your profile</h1>
      <form noValidate onSubmit={onSubmit} className="grid max-w-md gap-5">
        <TextField
          key={user.name}
          label="Full name"
          name="name"
          autoComplete="name"
          defaultValue={user.name}
          error={errors.name}
        />
        <TextField
          label="Email"
          type="email"
          value={user.email}
          disabled
          description="The email identifies your account. It can’t be changed yet."
        />
        <AvatarPicker
          name={user.name}
          value={avatar}
          onValueChange={(next) => {
            setPicked(next);
            setMessage("");
          }}
          error={errors.avatar}
        />
        <Button
          type="submit"
          disabled={pending}
          className="justify-self-start max-sm:w-full"
        >
          Save profile
        </Button>
        <p role="status" className="min-h-6 text-small">
          {message}
        </p>
      </form>
    </div>
  );
}
