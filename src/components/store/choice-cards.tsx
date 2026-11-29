"use client"

import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { useId, type ReactNode } from "react"
import { cn } from "@/lib/utils"

export type Choice<T extends string> = {
  value: T
  label: string
  description?: string
  /** Shown on the right, e.g. a price. */
  aside?: ReactNode
}

/** One choice among a few rows that each need explaining: delivery, payment. */
function ChoiceCards<T extends string>({
  label,
  choices,
  value,
  onValueChange,
  className,
}: {
  /** Names the group for screen readers. The heading above should match. */
  label: string
  choices: readonly Choice<T>[]
  value: T
  onValueChange: (value: T) => void
  className?: string
}) {
  const id = useId()
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onValueChange={(next) => onValueChange(next as T)}
      className={cn("grid gap-3", className)}
    >
      {choices.map((choice) => (
        <Radio.Root
          key={choice.value}
          value={choice.value}
          aria-labelledby={`${id}-${choice.value}-label`}
          aria-describedby={`${id}-${choice.value}-text`}
          className="group flex min-h-16 cursor-pointer items-center gap-4 rounded-xl border border-input bg-raised px-4 py-3 text-left transition-colors duration-150 ease-ui hover:border-foreground data-checked:border-foreground data-checked:ring-1 data-checked:ring-foreground"
        >
          <span
            aria-hidden
            className="flex size-5 shrink-0 items-center justify-center rounded-full border border-input group-data-checked:border-foreground"
          >
            <Radio.Indicator className="size-2.5 rounded-full bg-foreground" />
          </span>
          <span className="grid flex-1">
            <span id={`${id}-${choice.value}-label`} className="font-medium">
              {choice.label}
            </span>
            <span
              id={`${id}-${choice.value}-text`}
              className="text-small text-muted-foreground"
            >
              {choice.description}
            </span>
          </span>
          {choice.aside ? (
            <span className="tabular-nums">{choice.aside}</span>
          ) : null}
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}

export { ChoiceCards }
