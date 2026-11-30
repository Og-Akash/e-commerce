"use client"

import { Dialog } from "@base-ui/react/dialog"
import { NavigationMenu } from "@base-ui/react/navigation-menu"
import { ChevronDown, Menu, Search, ShoppingBag, User, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRef, useState, type ComponentProps, type ReactNode } from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Href = ComponentProps<typeof Link>["href"]

type NavLink = {
  label: string
  href: Href
  onSelect?: () => void
}

export type NavPanel = {
  /** The first link of each column is the only one the phone sheet shows. */
  columns: { title: string; links: (NavLink & { description: string })[] }[]
  card?: NavLink & {
    description: string
    image: { src: string; alt: string }
  }
}

export type NavItem = NavLink & {
  /** Opens a full-width panel on desktop. In the phone sheet its links sit under the word. */
  panel?: NavPanel
}

const wordClass =
  "flex items-center gap-1 py-2 text-[0.9375rem] font-medium whitespace-nowrap underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-150 hover:decoration-current"

/**
 * Opaque, one hairline, the same at every scroll depth. 56px on a phone,
 * 72px from 640px. The links move into a full-screen sheet under 1024px.
 */
function SiteHeader({
  name,
  mark,
  homeHref = "/",
  items,
  action,
  cartHref,
  onCartClick,
  cartCount = 0,
  search,
  account,
  accountIcon,
  className,
}: {
  name: string
  /** A small logo beside the name. */
  mark?: ReactNode
  homeHref?: Href
  /** Four to six one-word nouns. */
  items: NavItem[]
  /** The page's main action. It moves into the sheet on a phone. */
  action?: NavLink
  /** Give `cartHref` for a cart page, or `onCartClick` for a cart drawer. */
  cartHref?: Href
  onCartClick?: () => void
  cartCount?: number
  /** Icon links beside the cart. On a phone, search moves into the sheet. */
  search?: NavLink
  account?: NavLink
  /** Replaces the person icon, for example with the user's picture. */
  accountIcon?: ReactNode
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const cartLabel = `Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`
  const cartClass = cn(buttonVariants({ variant: "secondary" }), "min-w-11 px-3")
  const cartContent = (
    <>
      <ShoppingBag aria-hidden />
      <span aria-hidden className="tabular-nums">
        {cartCount}
      </span>
    </>
  )

  return (
    <header
      ref={header}
      className={cn("sticky top-0 z-10 border-b bg-background", className)}
    >
      <div className="page-wrap flex h-(--header-height) items-center gap-8">
        <Link
          href={homeHref}
          className="flex min-h-11 items-center gap-2 text-title font-semibold tracking-tight"
        >
          {mark}
          {name}
        </Link>

        <NavigationMenu.Root
          aria-label="Main"
          delay={150}
          className="hidden flex-1 lg:block"
        >
          <NavigationMenu.List className="flex gap-6">
            {items.map((item) => (
              <NavigationMenu.Item key={item.label}>
                {item.panel ? (
                  <>
                    <NavigationMenu.Trigger className={cn(wordClass, "cursor-pointer")}>
                      {item.label}
                      <ChevronDown aria-hidden className="size-3.5 opacity-60" />
                    </NavigationMenu.Trigger>
                    <NavigationMenu.Content className="w-full">
                      <PanelContent panel={item.panel} />
                    </NavigationMenu.Content>
                  </>
                ) : (
                  <NavigationMenu.Link
                    render={<Link href={item.href} onClick={item.onSelect} />}
                    className={wordClass}
                  >
                    {item.label}
                  </NavigationMenu.Link>
                )}
              </NavigationMenu.Item>
            ))}
          </NavigationMenu.List>
          <NavigationMenu.Portal>
            <NavigationMenu.Positioner
              anchor={header}
              side="bottom"
              align="start"
              collisionPadding={0}
              className="z-20 w-(--anchor-width)"
            >
              <NavigationMenu.Popup className="w-full border-b bg-background transition-[opacity,translate] duration-200 ease-ui data-ending-style:opacity-0 data-starting-style:-translate-y-1.5 data-starting-style:opacity-0">
                <NavigationMenu.Viewport />
              </NavigationMenu.Popup>
            </NavigationMenu.Positioner>
          </NavigationMenu.Portal>
        </NavigationMenu.Root>

        <div className="ml-auto flex items-center gap-2">
          {action ? (
            <Link
              href={action.href}
              onClick={action.onSelect}
              // five nav words leave no room for it from 1024 to 1279px
              className={cn(buttonVariants(), "max-sm:hidden lg:max-xl:hidden")}
            >
              {action.label}
            </Link>
          ) : null}
          {search ? (
            <Link
              href={search.href}
              aria-label={search.label}
              className={buttonVariants({
                variant: "ghost",
                size: "icon",
                className: "max-sm:hidden",
              })}
            >
              <Search aria-hidden />
            </Link>
          ) : null}
          {account ? (
            <Link
              href={account.href}
              aria-label={account.label}
              // below 360px it is reached through the menu sheet
              className={buttonVariants({
                variant: "ghost",
                size: "icon",
                className: "max-[22.5rem]:hidden",
              })}
            >
              {accountIcon ?? <User aria-hidden />}
            </Link>
          ) : null}
          {cartHref !== undefined ? (
            <Link href={cartHref} aria-label={cartLabel} className={cartClass}>
              {cartContent}
            </Link>
          ) : (
            <button
              type="button"
              onClick={onCartClick}
              aria-label={cartLabel}
              className={cartClass}
            >
              {cartContent}
            </button>
          )}
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger
              render={<Button variant="secondary" size="icon" />}
              aria-label="Open menu"
              className="lg:hidden"
            >
              <Menu aria-hidden />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Popup className="fixed inset-0 z-50 overflow-y-auto bg-background transition-opacity duration-200 ease-ui data-ending-style:opacity-0 data-starting-style:opacity-0">
                <div className="page-wrap flex h-(--header-height) items-center justify-between">
                  <Dialog.Title className="text-title font-semibold tracking-tight">
                    Menu
                  </Dialog.Title>
                  <Dialog.Close
                    render={<Button variant="secondary" size="icon" />}
                    aria-label="Close menu"
                  >
                    <X aria-hidden />
                  </Dialog.Close>
                </div>
                <nav aria-label="Main" className="page-wrap grid pb-12">
                  {items.map((item) => (
                    <div key={item.label} className="border-b">
                      <SheetLink
                        link={item}
                        onClose={() => setOpen(false)}
                        className="text-lead"
                      />
                      {item.panel ? (
                        <div className="grid pb-2 pl-4">
                          {item.panel.columns.map((column) => (
                            <SheetLink
                              key={column.title}
                              link={column.links[0]}
                              onClose={() => setOpen(false)}
                            />
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))}
                  {[search, account].map((link) =>
                    link ? (
                      <div key={link.label} className="border-b">
                        <SheetLink
                          link={link}
                          onClose={() => setOpen(false)}
                          className="text-lead"
                        />
                      </div>
                    ) : null
                  )}
                  {action ? (
                    <Link
                      href={action.href}
                      onClick={() => {
                        action.onSelect?.()
                        setOpen(false)
                      }}
                      className={cn(buttonVariants({ size: "lg" }), "mt-8")}
                    >
                      {action.label}
                    </Link>
                  ) : null}
                </nav>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  )
}

function SheetLink({
  link,
  onClose,
  className,
}: {
  link: NavLink
  onClose: () => void
  className?: string
}) {
  return (
    <Link
      href={link.href}
      onClick={() => {
        link.onSelect?.()
        onClose()
      }}
      className={cn("flex min-h-14 items-center", className)}
    >
      {link.label}
    </Link>
  )
}

function PanelContent({ panel }: { panel: NavPanel }) {
  return (
    <div className="page-wrap grid grid-cols-12 gap-6 py-8">
      {panel.columns.map((column) => (
        <div key={column.title} className="col-span-3 grid content-start gap-3">
          <p className="text-label font-medium text-muted-foreground">
            {column.title}
          </p>
          <ul className="grid gap-1">
            {column.links.map((link) => (
              <li key={link.label}>
                <NavigationMenu.Link
                  closeOnClick
                  render={<Link href={link.href} onClick={link.onSelect} />}
                  className="-mx-3 grid rounded-lg px-3 py-2 transition-colors duration-150 hover:bg-accent"
                >
                  <span className="font-medium">{link.label}</span>
                  <span className="text-small text-muted-foreground">
                    {link.description}
                  </span>
                </NavigationMenu.Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {panel.card ? (
        <NavigationMenu.Link
          closeOnClick
          render={<Link href={panel.card.href} onClick={panel.card.onSelect} />}
          className="group/card col-start-10 col-end-13 grid content-start gap-3"
        >
          <span className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-surface">
            <Image
              src={panel.card.image.src}
              alt={panel.card.image.alt}
              fill
              sizes="25vw"
              className="object-cover transition-transform duration-[400ms] ease-ui group-hover/card:scale-[1.03]"
            />
          </span>
          <span className="grid">
            <span className="font-medium">{panel.card.label}</span>
            <span className="text-small text-muted-foreground">
              {panel.card.description}
            </span>
          </span>
        </NavigationMenu.Link>
      ) : null}
    </div>
  )
}

export { SiteHeader }
