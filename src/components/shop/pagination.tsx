import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

/** The first, the last and the pages around this one; null stands for a gap. */
function numbers(current: number, pages: number) {
  const wanted = [...new Set([1, current - 1, current, current + 1, pages])]
    .filter((page) => page >= 1 && page <= pages)
    .sort((a, b) => a - b);
  return wanted.flatMap((page, index) => {
    const gap = page - (wanted[index - 1] ?? 0);
    // a gap of one page is shown as that page
    return gap === 2 ? [page - 1, page] : gap > 2 ? [null, page] : [page];
  });
}

const square = (current: boolean) =>
  buttonVariants({
    variant: "secondary",
    size: "icon",
    className: current
      ? "border-foreground bg-foreground text-background hover:bg-foreground"
      : "",
  });

/** Pages are links, so Back returns to the page before. */
export function ShopPagination({
  current,
  pages,
  hrefFor,
}: {
  current: number;
  pages: number;
  hrefFor: (page: number) => string;
}) {
  if (pages < 2) return null;
  return (
    <nav aria-label="Pages" className="justify-self-center pt-4">
      <ul className="flex flex-wrap items-center justify-center gap-2">
        {current > 1 ? (
          <li>
            <Link
              href={hrefFor(current - 1)}
              aria-label="Previous page"
              className={square(false)}
            >
              <ChevronLeft aria-hidden />
            </Link>
          </li>
        ) : null}
        {numbers(current, pages).map((page, index) => (
          <li key={page ?? `gap-${index}`}>
            {page === null ? (
              <span className="px-1 text-muted-foreground">…</span>
            ) : (
              <Link
                href={hrefFor(page)}
                aria-label={`Page ${page}`}
                aria-current={page === current ? "page" : undefined}
                className={square(page === current)}
              >
                {page}
              </Link>
            )}
          </li>
        ))}
        {current < pages ? (
          <li>
            <Link
              href={hrefFor(current + 1)}
              aria-label="Next page"
              className={square(false)}
            >
              <ChevronRight aria-hidden />
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}
