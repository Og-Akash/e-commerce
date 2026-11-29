"use client"

import Image from "next/image"
import Link from "next/link"
import { Price } from "@/components/store/price"
import { QuantityStepper } from "@/components/store/quantity-stepper"
import { Button } from "@/components/ui/button"
import type { Money } from "@/lib/money"

export type CartItem = {
  id: string
  name: string
  variant?: string
  image: { src: string; alt: string }
  unitPrice: Money
  quantity: number
  /** The most that can be ordered, from the stock. */
  max?: number
  href?: string
}

/** A row of the cart. Put it in a <ul>. */
function CartLine({
  item,
  onQuantityChange,
  onRemove,
  onNavigate,
}: {
  item: CartItem
  onQuantityChange: (quantity: number) => void
  onRemove: () => void
  /** Runs when the product link is followed, e.g. to close a drawer. */
  onNavigate?: () => void
}) {
  return (
    <li className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4 border-b py-6 first:pt-0 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-6">
      <div className="relative aspect-[4/5] self-start overflow-hidden rounded-xl bg-surface">
        <Image
          src={item.image.src}
          alt={item.image.alt}
          fill
          sizes="112px"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <div className="grid gap-1">
            <h3 className="text-body font-medium">
              {item.href ? (
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  className="underline decoration-transparent underline-offset-4 hover:decoration-current"
                >
                  {item.name}
                </Link>
              ) : (
                item.name
              )}
            </h3>
            {item.variant ? (
              <p className="text-small text-muted-foreground">{item.variant}</p>
            ) : null}
          </div>
          <Price amount={item.unitPrice * item.quantity} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <QuantityStepper
            value={item.quantity}
            onValueChange={onQuantityChange}
            max={item.max}
            label={`Quantity of ${item.name}`}
          />
          <Button
            variant="link"
            size="sm"
            onClick={onRemove}
            aria-label={`Remove ${item.name}`}
          >
            Remove
          </Button>
        </div>
      </div>
    </li>
  )
}

export { CartLine }
