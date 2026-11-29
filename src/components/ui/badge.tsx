import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex h-6 shrink-0 items-center gap-1 rounded-xs border px-2 text-label font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-transparent bg-surface text-foreground",
        solid: "border-transparent bg-foreground text-background",
        outline: "border-border-strong text-foreground",
        // a small brand mark for a reduced price, never a filled block
        sale: "border-primary-text text-primary-text",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function Badge({
  className,
  variant,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
