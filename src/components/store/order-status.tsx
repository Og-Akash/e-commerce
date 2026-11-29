import { Check, Clock, Truck, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { OrderStatus } from "@/lib/orders"

const statuses = {
  processing: { label: "Processing", Icon: Clock },
  shipped: { label: "Shipped", Icon: Truck },
  delivered: { label: "Delivered", Icon: Check },
  cancelled: { label: "Cancelled", Icon: X },
}

/** Told apart by icon and word, never by colour alone. */
function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { label, Icon } = statuses[status]
  return (
    <Badge variant={status === "cancelled" ? "outline" : "default"}>
      <Icon aria-hidden className="size-3.5" />
      {label}
    </Badge>
  )
}

export { OrderStatusBadge }
