import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Column = { label: string; numeric?: boolean };

/** Wide tables scroll inside their own frame; the page never scrolls sideways. */
function DataTable({
  label,
  columns,
  children,
}: {
  /** Names the table for screen readers. */
  label: string;
  columns: Column[];
  children: ReactNode;
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="relative overflow-x-auto"
    >
      <table className="w-full border-collapse text-small">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="border-b border-border-strong">
            {columns.map((column) => (
              <th
                key={column.label}
                scope="col"
                className={cn(
                  "px-3 py-3 text-left font-medium whitespace-nowrap text-muted-foreground first:pl-0 last:pr-0",
                  column.numeric && "text-right",
                )}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

const Row = (props: ComponentProps<"tr">) => (
  <tr className="border-b last:border-0" {...props} />
);

function Cell({
  numeric,
  className,
  ...props
}: ComponentProps<"td"> & { numeric?: boolean }) {
  return (
    <td
      className={cn(
        "px-3 py-3 align-middle first:pl-0 last:pr-0",
        numeric && "text-right whitespace-nowrap tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

/** The link that opens a row's record. */
const rowLinkClass =
  "inline-flex min-h-11 items-center font-medium underline decoration-foreground/25 underline-offset-4 hover:decoration-current";

export { DataTable, Row, Cell, rowLinkClass };
