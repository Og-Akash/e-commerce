import Image from "next/image"
import type { CartItem } from "@/components/store/cart-line"
import { formatMoney } from "@/lib/money"

/** A read-only list of what is being, or was, bought. */
function OrderItems({ items }: { items: CartItem[] }) {
  return (
    <ul className="grid">
      {items.map((item) => (
        <li
          key={item.id}
          className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-4 border-b py-4 first:pt-0"
        >
          <span className="relative aspect-[4/5] overflow-hidden rounded-lg bg-surface">
            <Image
              src={item.image.src}
              alt=""
              fill
              sizes="160px"
              className="object-cover"
            />
          </span>
          <span className="grid">
            <span className="font-medium">{item.name}</span>
            <span className="text-small text-muted-foreground">
              Quantity {item.quantity}
            </span>
          </span>
          <span className="tabular-nums">
            {formatMoney(item.unitPrice * item.quantity)}
          </span>
        </li>
      ))}
    </ul>
  )
}

export { OrderItems }
