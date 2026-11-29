import { Check, Clock, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

export type Stock =
  | { state: "in" }
  | { state: "low"; left: number }
  | { state: "out" }

/** Told apart by icon and words, so it needs no traffic-light colours. */
function StockStatus({ stock, className }: { stock: Stock; className?: string }) {
  const Icon = stock.state === "in" ? Check : stock.state === "low" ? Clock : Minus
  const text =
    stock.state === "in"
      ? "In stock"
      : stock.state === "low"
        ? `Only ${stock.left} left`
        : "Sold out"
  return (
    <p
      className={cn(
        "flex items-center gap-2 text-small",
        stock.state === "out" && "text-muted-foreground",
        className
      )}
    >
      <Icon aria-hidden className="size-4 shrink-0" />
      {text}
    </p>
  )
}

export { StockStatus }
