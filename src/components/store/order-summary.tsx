import type { ReactNode } from "react"
import { formatMoney, type Money } from "@/lib/money"
import { cn } from "@/lib/utils"

function OrderSummary({
  subtotal,
  shipping,
  currency,
  locale,
  children,
  className,
}: {
  subtotal: Money
  /** Leave out until the address is known. */
  shipping?: Money
  currency?: string
  locale?: string
  /** The checkout button. */
  children?: ReactNode
  className?: string
}) {
  const money = (amount: Money) => formatMoney(amount, currency, locale)
  return (
    <section
      aria-label="Order summary"
      className={cn("grid gap-6 rounded-2xl bg-surface p-6 sm:p-8", className)}
    >
      <h3 className="text-title font-medium">Order summary</h3>
      <dl className="grid gap-3 tabular-nums">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd>{money(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Shipping</dt>
          <dd>
            {shipping === undefined
              ? "Calculated at checkout"
              : shipping === 0
                ? "Free"
                : money(shipping)}
          </dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-border-strong pt-4 text-title font-medium">
          <dt>Total</dt>
          <dd>{money(subtotal + (shipping ?? 0))}</dd>
        </div>
      </dl>
      {children}
    </section>
  )
}

export { OrderSummary }
