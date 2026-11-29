"use client"

import { Dialog } from "@base-ui/react/dialog"
import type { ReactNode } from "react"

/** A short decision that blocks the page: confirm, approve, cancel. */
function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: ReactNode
  /** The buttons, primary first. */
  children: ReactNode
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40 transition-opacity duration-200 ease-ui data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100svh-3rem)] w-[min(100%-3rem,28rem)] -translate-x-1/2 -translate-y-1/2 gap-6 overflow-y-auto rounded-2xl bg-background p-6 transition-opacity duration-200 ease-ui data-ending-style:opacity-0 data-starting-style:opacity-0 sm:p-8">
          <div className="grid gap-2">
            <Dialog.Title className="text-h3">{title}</Dialog.Title>
            <Dialog.Description>{description}</Dialog.Description>
          </div>
          <div className="grid gap-3">{children}</div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export { Modal }
