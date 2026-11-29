import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
<<<<<<< Updated upstream
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
=======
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
>>>>>>> Stashed changes
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

<<<<<<< Updated upstream
=======
/** Button classes for links. Conflicts are already resolved, so `border-*` variants hold. */
function buttonVariants(props?: Parameters<typeof variantClasses>[0]) {
  return cn(variantClasses(props))
}

>>>>>>> Stashed changes
function Button({
  className,
  variant = "default",
  size = "default",
  ...props
<<<<<<< Updated upstream
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
=======
}: ButtonPrimitive.Props & VariantProps<typeof variantClasses>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
>>>>>>> Stashed changes
      {...props}
    />
  )
}

export { Button, buttonVariants }
