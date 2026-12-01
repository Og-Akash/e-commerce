"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { useId } from "react";
import { UserAvatar } from "@/components/store/user-avatar";
import { avatarById, AVATARS } from "@/lib/avatars";

const choiceClass =
  "size-16 cursor-pointer rounded-full ring-offset-2 ring-offset-background transition-[box-shadow,translate] duration-150 ease-ui hover:-translate-y-px data-checked:ring-3 data-checked:ring-foreground";

/** One picture, or none. `value` is an avatar id; "" shows the initial. */
export function AvatarPicker({
  name,
  value,
  onValueChange,
  error,
}: {
  /** For the initial that is shown when no picture is chosen. */
  name: string;
  value: string;
  onValueChange: (value: string) => void;
  error?: string;
}) {
  const legendId = useId();
  const choices = [
    { id: "", label: "No picture, show my initial", src: null },
    ...AVATARS,
  ];
  return (
    <div className="grid gap-3">
      <p id={legendId} className="text-small">
        <span className="font-medium">Profile picture:</span>{" "}
        <span className="text-muted-foreground">
          {avatarById(value)?.label ?? "Your initial"}
        </span>
      </p>
      <RadioGroup
        aria-labelledby={legendId}
        value={value}
        onValueChange={(next) => onValueChange(next as string)}
        className="flex flex-wrap gap-3"
      >
        {choices.map((choice) => (
          <Radio.Root
            key={choice.id}
            value={choice.id}
            aria-label={choice.label}
            className={choiceClass}
          >
            <UserAvatar
              src={choice.src}
              name={name}
              className="size-full text-title"
            />
          </Radio.Root>
        ))}
      </RadioGroup>
      {error ? (
        <p className="text-small font-medium text-destructive">{error}</p>
      ) : null}
    </div>
  );
}
