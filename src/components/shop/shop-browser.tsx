"use client";

import { useSearchParams } from "next/navigation";
import { EmptyState } from "@/components/store/empty-state";
import { ProductGrid } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { categories } from "@/data/store";
import { findProducts, readQuery, sorts } from "./catalogue";
import { ProductTile } from "./product-tile";

const options = [{ id: "", name: "All" }, ...categories];

/** Filters live in the address bar, so a result can be shared or revisited. */
export function ShopBrowser() {
  const params = useSearchParams();
  const query = readQuery(params);
  const found = findProducts(query);

  function change(key: "category" | "sort" | "q", value: string) {
    const next = new URLSearchParams(params.toString());
    if (value && !(key === "sort" && value === "featured")) next.set(key, value);
    else next.delete(key);
    const search = next.toString();
    window.history.replaceState(null, "", search ? `/shop?${search}` : "/shop");
  }

  return (
    <div className="grid gap-8">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] sm:gap-6">
        <TextField
          label="Search products"
          type="search"
          value={query.search}
          onChange={(event) => change("q", event.target.value)}
        />
        <SelectField
          label="Sort by"
          value={query.sort}
          onChange={(event) => change("sort", event.target.value)}
        >
          {sorts.map((sort) => (
            <option key={sort.id} value={sort.id}>
              {sort.name}
            </option>
          ))}
        </SelectField>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap gap-2"
        >
          {options.map((option) => {
            const pressed = (query.category ?? "") === option.id;
            return (
              <Button
                key={option.id}
                variant="secondary"
                size="sm"
                aria-pressed={pressed}
                onClick={() => change("category", option.id)}
                className="aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground"
              >
                {option.name}
              </Button>
            );
          })}
        </div>
        <p role="status" className="text-small text-muted-foreground">
          {found.length} {found.length === 1 ? "product" : "products"}
        </p>
      </div>
      {found.length > 0 ? (
        <ProductGrid>
          {found.map((product) => (
            <li key={product.id}>
              <ProductTile product={product} />
            </li>
          ))}
        </ProductGrid>
      ) : (
        <EmptyState
          title="No products match"
          action={
            <Button
              variant="secondary"
              onClick={() => window.history.replaceState(null, "", "/shop")}
            >
              Clear search and filters
            </Button>
          }
        >
          Try a shorter search, or look in every category.
        </EmptyState>
      )}
    </div>
  );
}
