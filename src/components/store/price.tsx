import { formatMoney, type Money } from "@/lib/money"
import { cn } from "@/lib/utils"

const sizes = {
  sm: "text-small",
  md: "text-body",
  lg: "text-stat",
}

function Price({
  amount,
  compareAt,
  size = "md",
  currency,
  locale,
  className,
}: {
  amount: Money
  /** The earlier price. Shown only when it is higher than `amount`. */
  compareAt?: Money
  size?: keyof typeof sizes
  currency?: string
  locale?: string
  className?: string
}) {
  const reduced = compareAt !== undefined && compareAt > amount
  return (
    <span
      className={cn(
        "inline-flex flex-wrap items-baseline gap-x-2 whitespace-nowrap tabular-nums",
        sizes[size],
        className
      )}
    >
      {reduced ? <span className="sr-only">Now</span> : null}
      <span className="font-medium">{formatMoney(amount, currency, locale)}</span>
      {reduced ? (
        <>
          <span className="sr-only">, was</span>
          <s
            className={cn(
              "text-muted-foreground",
              size === "lg" && "text-lead tracking-normal"
            )}
          >
            {formatMoney(compareAt, currency, locale)}
          </s>
        </>
      ) : null}
    </span>
  )
}

export { Price }
