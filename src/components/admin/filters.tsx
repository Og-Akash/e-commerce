import { CircleCheck } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { cn } from "@/lib/utils";

/** The first value of a search parameter, as text. */
const param = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

/** An address with only the parameters that have a value. */
function withParams(path: string, values: Record<string, string>) {
  const query = new URLSearchParams(
    Object.entries(values).filter(([, value]) => value),
  ).toString();
  return query ? `${path}?${query}` : path;
}

function FilterTabs({
  label,
  options,
}: {
  label: string;
  options: { label: string; href: string; current: boolean; count?: number }[];
}) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {options.map((option) => (
          <li key={option.label}>
            <Link
              href={option.href}
              aria-current={option.current ? "true" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-2 rounded-lg border px-4 text-small font-medium transition-colors duration-150",
                option.current
                  ? "border-foreground bg-foreground text-background"
                  : "border-border-strong hover:bg-accent",
              )}
            >
              {option.label}
              {option.count === undefined ? null : (
                <span className="tabular-nums">{option.count}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** A search that lives in the address, so it can be bookmarked and shared. */
function SearchForm({
  path,
  query,
  label,
  keep = {},
  children,
}: {
  path: string;
  query: string;
  label: string;
  /** Filters set elsewhere that a new search must not drop. */
  keep?: Record<string, string>;
  /** Extra fields. */
  children?: ReactNode;
}) {
  return (
    // keyed so the fields follow the address when it changes under them
    <Form
      key={JSON.stringify([query, keep])}
      action={path}
      role="search"
      className="flex flex-wrap items-end gap-3"
    >
      {Object.entries(keep).map(([name, value]) =>
        value ? <input key={name} type="hidden" name={name} value={value} /> : null,
      )}
      <TextField
        label={label}
        name="q"
        type="search"
        defaultValue={query}
        className="min-w-48 flex-1 sm:max-w-80"
      />
      {children}
      <Button type="submit" variant="secondary" size="lg">
        Search
      </Button>
      <Link href={path} className={buttonVariants({ variant: "link" })}>
        Clear filters
      </Link>
    </Form>
  );
}

const PAGE_SIZE = 20;

function paginate<T>(items: T[], page: string) {
  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const current = Math.min(pages, Math.max(1, Math.floor(Number(page)) || 1));
  return {
    rows: items.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
    current,
    pages,
    total: items.length,
  };
}

function Pagination({
  current,
  pages,
  total,
  noun,
  hrefFor,
}: {
  current: number;
  pages: number;
  total: number;
  noun: string;
  hrefFor: (page: string) => string;
}) {
  const link = buttonVariants({ variant: "secondary", size: "sm" });
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-small">
      <p className="text-muted-foreground">
        {total} {noun}. Page {current} of {pages}.
      </p>
      {pages > 1 ? (
        <nav aria-label="Pages" className="flex gap-2">
          {current > 1 ? (
            <Link href={hrefFor(String(current - 1))} className={link}>
              Previous page
            </Link>
          ) : null}
          {current < pages ? (
            <Link href={hrefFor(String(current + 1))} className={link}>
              Next page
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}

/** Confirms a create or delete after the redirect back to a list. */
function Notice({ notice, noun }: { notice: string; noun: string }) {
  if (notice !== "created" && notice !== "deleted") return null;
  return (
    <p role="status" className="flex items-center gap-3 rounded-xl bg-surface p-4">
      <CircleCheck aria-hidden className="size-5 shrink-0" />
      {noun} {notice}.
    </p>
  );
}

export { param, withParams, FilterTabs, SearchForm, paginate, Pagination, Notice };
