import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

/** The look of every secondary action. `outline` is the same button under shadcn's name. */
const secondary =
  "border-border-strong bg-background text-foreground hover:border-foreground/35 hover:bg-[color-mix(in_oklab,var(--background),var(--foreground)_6%)] aria-expanded:bg-[color-mix(in_oklab,var(--background),var(--foreground)_6%)]"

const variantClasses = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent bg-clip-padding text-body font-medium whitespace-nowrap select-none transition-[background-color,border-color,translate,scale] duration-[120ms] ease-ui hover:duration-150 active:scale-[0.985] active:translate-y-px active:duration-[90ms] disabled:pointer-events-none disabled:opacity-45 data-disabled:pointer-events-none data-disabled:opacity-45 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // the only filled brand button: one per view
        default:
          "bg-primary text-primary-foreground pointer-fine:hover:not-active:-translate-y-px hover:bg-primary-hover",
        secondary: cn(secondary, "pointer-fine:hover:not-active:-translate-y-px"),
        outline: cn(secondary, "pointer-fine:hover:not-active:-translate-y-px"),
        // icon controls and low-weight actions
        ghost: "text-foreground hover:bg-accent aria-expanded:bg-accent",
        destructive:
          "border-destructive/35 text-destructive hover:border-destructive/60 hover:bg-destructive/8",
        link: "text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-current active:scale-100 active:translate-y-0",
      },
      size: {
        // every size is at least 44px tall on a touch screen
        default: "h-11 px-6",
        xs: "h-8 gap-1 px-2.5 text-label pointer-coarse:h-11",
        sm: "h-9 px-4 text-small pointer-coarse:h-11",
        lg: "h-12 px-6",
        xl: "h-16 px-8 text-lead",
        icon: "size-11",
        "icon-xs": "size-8 pointer-coarse:size-11",
        "icon-sm": "size-9 pointer-coarse:size-11",
        "icon-lg": "size-12",
      },
    },
    compoundVariants: [
      { variant: "link", className: "h-auto px-0 pointer-coarse:h-11" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/** Button classes for links. Conflicts are already resolved, so `border-*` variants hold. */
function buttonVariants(props?: Parameters<typeof variantClasses>[0]) {
  return cn(variantClasses(props))
}

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof variantClasses>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }
