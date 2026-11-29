"use client"

import { Dialog } from "@base-ui/react/dialog"
import { X } from "lucide-react"
import Link from "next/link"
import { CartLine, type CartItem } from "@/components/store/cart-line"
import { OrderSummary } from "@/components/store/order-summary"
import { Button, buttonVariants } from "@/components/ui/button"
import type { Money } from "@/lib/money"

/** The cart as a side panel: full width on a phone, 480px from there up. */
function CartDrawer({
  open,
  onOpenChange,
  items,
  shipping,
  onQuantityChange,
  onRemove,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: CartItem[]
  /** Estimated standard delivery for this cart. */
  shipping: Money
  onQuantityChange: (id: string, quantity: number) => void
  onRemove: (id: string) => void
}) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  )
  const close = () => onOpenChange(false)
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40 transition-opacity duration-200 ease-ui data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[30rem] flex-col bg-background transition-[translate] duration-[240ms] ease-ui data-ending-style:translate-x-full data-starting-style:translate-x-full">
          <div className="flex items-center justify-between gap-4 border-b px-6 py-3">
            <Dialog.Title className="text-title font-medium">
              Your cart
            </Dialog.Title>
            <Dialog.Close
              render={<Button variant="secondary" size="icon" />}
              aria-label="Close cart"
            >
              <X aria-hidden />
            </Dialog.Close>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {items.length === 0 ? (
              <div className="grid justify-items-start gap-4">
                <p>Your cart is empty.</p>
                <Link
                  href="/shop"
                  onClick={close}
                  className={buttonVariants({ variant: "secondary" })}
                >
                  Shop the collection
                </Link>
              </div>
            ) : (
              <div className="grid gap-6">
                <ul>
                  {items.map((item) => (
                    <CartLine
                      key={item.id}
                      item={item}
                      onNavigate={close}
                      onQuantityChange={(next) => onQuantityChange(item.id, next)}
                      onRemove={() => onRemove(item.id)}
                    />
                  ))}
                </ul>
                <OrderSummary subtotal={subtotal} shipping={shipping}>
                  <div className="grid gap-3">
                    <Link
                      href="/checkout"
                      onClick={close}
                      className={buttonVariants({ size: "lg" })}
                    >
                      Go to checkout
                    </Link>
                    <Link
                      href="/cart"
                      onClick={close}
                      className={buttonVariants({ variant: "secondary", size: "lg" })}
                    >
                      View cart
                    </Link>
                  </div>
                </OrderSummary>
              </div>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export { CartDrawer }
