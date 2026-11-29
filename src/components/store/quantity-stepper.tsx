"use client"

import { NumberField } from "@base-ui/react/number-field"
import { Minus, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

const stepClass =
  "flex w-11 cursor-pointer items-center justify-center transition-colors duration-150 hover:bg-accent focus-visible:-outline-offset-2 data-disabled:cursor-not-allowed data-disabled:opacity-35 data-disabled:hover:bg-transparent"

function QuantityStepper({
  value,
  onValueChange,
  label,
  min = 1,
  max = 10,
  className,
}: {
  value: number
  onValueChange: (value: number) => void
  /** Names the product, e.g. "Quantity of Striped wool throw". */
  label: string
  min?: number
  max?: number
  className?: string
}) {
  return (
    <NumberField.Root
      value={value}
      min={min}
      max={max}
      onValueChange={(next) => {
        // an emptied input reports null: keep the last good quantity
        if (next !== null) onValueChange(next)
      }}
      className={cn("w-fit", className)}
    >
      <NumberField.Group className="flex h-12 overflow-hidden rounded-lg border border-input bg-raised">
        <NumberField.Decrement aria-label="Decrease quantity" className={stepClass}>
          <Minus aria-hidden className="size-4" />
        </NumberField.Decrement>
        <NumberField.Input
          aria-label={label}
          className="w-12 bg-transparent text-center text-body font-medium tabular-nums focus-visible:-outline-offset-2"
        />
        <NumberField.Increment aria-label="Increase quantity" className={stepClass}>
          <Plus aria-hidden className="size-4" />
        </NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
  )
}

export { QuantityStepper }
