import type { ReactNode } from "react"

/** What happened, then the way forward. */
function EmptyState({
  title,
  children,
  action,
}: {
  title: string
  children?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="grid justify-items-start gap-4 rounded-2xl bg-surface p-6 sm:p-12">
      <h2 className="text-h3">{title}</h2>
      {children ? <p className="max-w-[52ch]">{children}</p> : null}
      {action}
    </div>
  )
}

export { EmptyState }
