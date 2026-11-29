import { ChevronRight } from "lucide-react"
import Link from "next/link"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

type Crumb = { label: string; href: ComponentProps<typeof Link>["href"] }

function Breadcrumbs({ items, current }: { items: Crumb[]; current: string }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 text-small">
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-2">
            <Link
              href={item.href}
              className="flex min-h-11 items-center text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {item.label}
            </Link>
            <ChevronRight aria-hidden className="size-3.5 text-muted-foreground" />
          </li>
        ))}
        <li aria-current="page" className="flex min-h-11 items-center">
          {current}
        </li>
      </ol>
    </nav>
  )
}

/** The frame of every page that is not the home page: one h1, then content. */
function PageShell({
  title,
  lead,
  crumbs,
  children,
  className,
}: {
  title: string
  lead?: ReactNode
  crumbs?: Crumb[]
  children: ReactNode
  className?: string
}) {
  return (
    <div className="page-wrap grid grid-cols-[minmax(0,1fr)] gap-8 pt-6 pb-16 sm:pb-24">
      <div className="grid gap-3">
        {crumbs ? <Breadcrumbs items={crumbs} current={title} /> : null}
        <h1 className={cn("text-h2", !crumbs && "pt-6")}>{title}</h1>
        {lead ? <p className="max-w-[62ch]">{lead}</p> : null}
      </div>
      <div className={cn("min-w-0", className)}>{children}</div>
    </div>
  )
}

/** Holds a page's place while the browser reads saved data. */
function PageLoading({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="page-wrap min-h-[60svh] py-16">
      <span className="sr-only">{label}</span>
      <div aria-hidden className="grid animate-pulse gap-6">
        <div className="h-10 w-2/3 max-w-sm rounded-lg bg-surface" />
        <div className="h-64 rounded-2xl bg-surface" />
      </div>
    </div>
  )
}

export { Breadcrumbs, PageShell, PageLoading }
