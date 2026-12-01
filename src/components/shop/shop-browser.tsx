"use client";

import { Dialog } from "@base-ui/react/dialog";
import { SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { EmptyState } from "@/components/store/empty-state";
import { ProductGrid } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import type { Category, Product } from "@/data/store";
import {
  activeFilters,
  findProducts,
  materialsIn,
  noFilters,
  pageOf,
  readQuery,
  shopHref,
  sorts,
  type Query,
  type SortId,
} from "./catalogue";
import { FilterPanel } from "./filter-panel";
import { ShopPagination } from "./pagination";
import { ProductTile } from "./product-tile";

/** Filters live in the address bar, so a result can be shared or revisited. */
export function ShopBrowser({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  const query = readQuery(
    useSearchParams(),
    categories,
    materialsIn(products),
  );
  const found = findProducts(products, query);
  const { shown, current, pages, from, to } = pageOf(found, query.page);
  const active = activeFilters(query, categories);
  // the search box has its own value, so it isn't counted on the button
  const filterCount = active.length - (query.search ? 1 : 0);
  const [open, setOpen] = useState(false);
  // While the search box is in use it holds its own text: the address updates a
  // moment later, which would throw the cursor to the end.
  const [typed, setTyped] = useState<string | null>(null);

  useLayoutEffect(
    () => () => {
      setOpen(false);
      setTyped(null);
    },
    [],
  );

  // a new search, filter or order starts again at the first page
  function change(next: Query) {
    window.history.replaceState(null, "", shopHref({ ...next, page: 1 }));
  }
  const clear = () => change({ ...query, ...noFilters });
  const results = `${found.length} ${found.length === 1 ? "product" : "products"}`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-12 lg:gap-6">
      <aside
        aria-label="Filters"
        // stays under the header, and scrolls by itself when the screen is short.
        // The side padding keeps focus rings from being clipped.
        className="sticky top-[calc(var(--header-height)+1.5rem)] -ml-1 hidden max-h-[calc(100svh-var(--header-height)-3rem)] content-start self-start overflow-y-auto py-1 pl-1 lg:col-span-3 lg:grid lg:pr-6"
      >
        <FilterPanel {...{ categories, products, query }} onChange={change} />
      </aside>

      <div className="grid min-w-0 content-start gap-6 lg:col-span-9">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] sm:gap-6">
          <TextField
            label="Search products"
            type="search"
            value={typed ?? query.search}
            maxLength={80}
            onChange={(event) => {
              setTyped(event.target.value);
              change({ ...query, search: event.target.value });
            }}
            onBlur={() => setTyped(null)}
          />
          <SelectField
            label="Sort by"
            value={query.sort}
            onChange={(event) =>
              change({ ...query, sort: event.target.value as SortId })
            }
          >
            {sorts.map((sort) => (
              <option key={sort.id} value={sort.id}>
                {sort.name}
              </option>
            ))}
          </SelectField>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger
              render={<Button variant="secondary" />}
              className="lg:hidden"
            >
              <SlidersHorizontal aria-hidden />
              {filterCount > 0 ? `Filters (${filterCount})` : "Filters"}
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40 transition-opacity duration-200 ease-ui data-ending-style:opacity-0 data-starting-style:opacity-0" />
              <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[24rem] flex-col bg-background transition-[translate] duration-[240ms] ease-ui data-ending-style:translate-x-full data-starting-style:translate-x-full">
                <div className="flex items-center justify-between gap-4 border-b px-6 py-3">
                  <Dialog.Title className="text-title font-medium">
                    Filters
                  </Dialog.Title>
                  <Dialog.Close
                    render={<Button variant="secondary" size="icon" />}
                    aria-label="Close filters"
                  >
                    <X aria-hidden />
                  </Dialog.Close>
                </div>
                <div className="flex-1 overflow-y-auto p-6">
                  <FilterPanel
                    {...{ categories, products, query }}
                    onChange={change}
                  />
                </div>
                <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 border-t px-6 py-4">
                  <Button
                    variant="secondary"
                    disabled={active.length === 0}
                    onClick={clear}
                  >
                    Clear all
                  </Button>
                  <Dialog.Close render={<Button />}>Show {results}</Dialog.Close>
                </div>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
          <p role="status" className="text-small text-muted-foreground">
            {pages > 1 ? `${from} to ${to} of ${results}` : results}
          </p>
        </div>

        {active.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <ul aria-label="Filters in use" className="contents">
              {active.map((filter) => (
                <li key={filter.label}>
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-label={`Remove filter ${filter.label}`}
                    onClick={() => change(filter.without)}
                  >
                    <span className="max-w-[24ch] truncate">
                      {filter.label}
                    </span>
                    <X aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
            <Button variant="link" size="sm" onClick={clear}>
              Clear all
            </Button>
          </div>
        ) : null}

        {found.length > 0 ? (
          <>
            <ProductGrid className="lg:grid-cols-3">
              {shown.map((product) => (
                <li key={product.id}>
                  <ProductTile product={product} />
                </li>
              ))}
            </ProductGrid>
            <ShopPagination
              current={current}
              pages={pages}
              hrefFor={(page) => shopHref({ ...query, page })}
            />
          </>
        ) : (
          <EmptyState
            title="No products match"
            action={
              <Button variant="secondary" onClick={clear}>
                Clear search and filters
              </Button>
            }
          >
            Remove a filter, widen the price range or try a shorter search.
          </EmptyState>
        )}
      </div>
    </div>
  );
}
