"use client"

import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { useId } from "react"
import { cn } from "@/lib/utils"

export type Option = {
  value: string
  label: string
  /** A product colour, as data. Giving one turns the choice into a swatch. */
  swatch?: string
  soldOut?: boolean
}

/** One choice from a short list: colour, size, finish. Arrow keys move through it. */
function OptionPicker({
  legend,
  options,
  value,
  onValueChange,
  className,
}: {
  legend: string
  options: Option[]
  value: string
  onValueChange: (value: string) => void
  className?: string
}) {
  const legendId = useId()
  const selected = options.find((option) => option.value === value)
  return (
    <div className={cn("grid gap-3", className)}>
      <p id={legendId} className="text-small">
        <span className="font-medium">{legend}:</span>{" "}
        <span className="text-muted-foreground">{selected?.label}</span>
      </p>
      <RadioGroup
        aria-labelledby={legendId}
        value={value}
        onValueChange={(next) => onValueChange(next as string)}
        className="flex flex-wrap gap-2"
      >
        {options.map((option) => (
          <Radio.Root
            key={option.value}
            value={option.value}
            disabled={option.soldOut}
            aria-label={option.soldOut ? `${option.label}, sold out` : option.label}
            className={cn(
              "flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-input text-small font-medium transition-colors duration-150 ease-ui data-checked:border-foreground data-checked:ring-1 data-checked:ring-foreground data-disabled:cursor-not-allowed data-disabled:border-border-strong",
              option.swatch
                ? "relative size-11 rounded-full p-1"
                : "px-4 hover:bg-accent data-disabled:text-muted-foreground data-disabled:line-through data-disabled:hover:bg-transparent"
            )}
          >
            {option.swatch ? (
              <>
                <span
                  aria-hidden
                  style={{ backgroundColor: option.swatch }}
                  className="size-full rounded-full border border-black/15"
                />
                {option.soldOut ? (
                  <span
                    aria-hidden
                    className="absolute h-px w-full -rotate-45 bg-foreground"
                  />
                ) : null}
              </>
            ) : (
              option.label
            )}
          </Radio.Root>
        ))}
      </RadioGroup>
    </div>
  )
}

export { OptionPicker }
