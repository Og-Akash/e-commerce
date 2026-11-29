import type { ComponentProps, ReactNode } from "react";
import { Breadcrumbs } from "@/components/store/page-shell";
import { cn } from "@/lib/utils";

/** One per admin page: the h1, what the page is for, and its main action. */
function AdminHeader({
  title,
  lead,
  crumbs,
  action,
}: {
  title: string;
  lead?: ReactNode;
  crumbs?: ComponentProps<typeof Breadcrumbs>["items"];
  action?: ReactNode;
}) {
  return (
    <header className="grid gap-1">
      {crumbs ? <Breadcrumbs items={crumbs} current={title} /> : null}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid gap-1">
          <h1 className="text-h3">{title}</h1>
          {lead ? (
            <p className="max-w-[62ch] text-muted-foreground">{lead}</p>
          ) : null}
        </div>
        {action}
      </div>
    </header>
  );
}

function Panel({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "grid grid-cols-[minmax(0,1fr)] content-start gap-4 rounded-xl border p-4 sm:p-6",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-title">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function StatTile({
  label,
  value,
  note,
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
}) {
  return (
    <div className="grid content-start gap-1 rounded-xl bg-surface p-4 sm:p-6">
      <dt className="text-small text-muted-foreground">{label}</dt>
      <dd className="text-stat">{value}</dd>
      {note ? <dd className="text-small text-muted-foreground">{note}</dd> : null}
    </div>
  );
}

const StatRow = ({ children }: { children: ReactNode }) => (
  <dl className="grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-4">
    {children}
  </dl>
);

export { AdminHeader, Panel, StatTile, StatRow };
