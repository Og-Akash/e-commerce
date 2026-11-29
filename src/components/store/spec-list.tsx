import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** Specs, delivery terms, sizing. Each row closes with its own hairline. */
function SpecList({
  items,
  className,
  ...props
}: ComponentProps<"dl"> & { items: { term: string; value: string }[] }) {
  return (
    <dl className={cn("grid", className)} {...props}>
      {items.map((item) => (
        <div
          key={item.term}
          className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-6 border-b py-4 first:pt-0"
        >
          <dt className="text-muted-foreground">{item.term}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export { SpecList }
