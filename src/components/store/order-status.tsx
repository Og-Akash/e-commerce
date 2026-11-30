import { Check, Clock, Truck, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { OrderStatus, PaymentStatus } from "@/lib/orders"

const statuses = {
  processing: { label: "Processing", Icon: Clock },
  shipped: { label: "Shipped", Icon: Truck },
  delivered: { label: "Delivered", Icon: Check },
  cancelled: { label: "Cancelled", Icon: X },
}

/** What the money adds to the story, if anything. */
function describe(status: OrderStatus, payment?: PaymentStatus) {
  const found = statuses[status]
  if (status === "processing" && payment === "pending") {
    return { ...found, label: "Awaiting payment" }
  }
  if (status === "cancelled" && payment === "failed") {
    return { ...found, label: "Not paid" }
  }
  if (payment === "refund_due") return { ...found, label: "Cancelled, refund due" }
  if (payment === "refunded") return { ...found, label: "Cancelled, refunded" }
  return found
}

/** Told apart by icon and word, never by colour alone. */
function OrderStatusBadge({
  status,
  payment,
}: {
  status: OrderStatus
  payment?: PaymentStatus
}) {
  const { label, Icon } = describe(status, payment)
  return (
    <Badge variant={status === "cancelled" ? "outline" : "default"}>
      <Icon aria-hidden className="size-3.5" />
      {label}
    </Badge>
  )
}

export { OrderStatusBadge }
