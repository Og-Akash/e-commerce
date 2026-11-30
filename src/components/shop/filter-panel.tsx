"use client";

import { useId, useState, type ReactNode, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import type { Category, Product } from "@/data/store";
import { cn } from "@/lib/utils";
import {
  countChoices,
  flags,
  materialsIn,
  priceRangeOf,
  toggle,
  type Query,
} from "./catalogue";

/** The filter controls. The sidebar and the phone drawer both show these. */
export function FilterPanel({
  categories,
  products,
  query,
  onChange,
}: {
  categories: Category[];
  products: Product[];
  query: Query;
  onChange: (next: Query) => void;
}) {
  const count = countChoices(products, query);
  const materials = materialsIn(products);
  return (
    <div className="grid gap-8">
      <Group legend="Category">
        <ul>
          {categories.map((category) => (
            <li key={category.id}>
              <Check
                label={category.name}
                count={count.category(category.id)}
                checked={query.categories.includes(category.id)}
                onChange={() =>
                  onChange({
                    ...query,
                    categories: toggle(query.categories, category.id),
                  })
                }
              />
            </li>
          ))}
        </ul>
      </Group>

      <PriceRange
        range={priceRangeOf(products)}
        query={query}
        onChange={onChange}
      />

      <Group legend="Material">
        <ul className="flex flex-wrap gap-2">
          {materials.map((material) => {
            const pressed = query.materials.includes(material);
            const found = count.material(material);
            return (
              <li key={material}>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-pressed={pressed}
                  // a choice in use can always be taken off again
                  disabled={found === 0 && !pressed}
                  onClick={() =>
                    onChange({
                      ...query,
                      materials: toggle(query.materials, material),
                    })
                  }
                  className="aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground"
                >
                  {material}
                  <span className="tabular-nums opacity-70">{found}</span>
                </Button>
              </li>
            );
          })}
        </ul>
      </Group>

      <Group legend="Show">
        <ul>
          {flags.map((flag) => (
            <li key={flag.id}>
              <Check
                label={flag.name}
                count={count.flag(flag)}
                checked={query.flags.includes(flag.id)}
                onChange={() =>
                  onChange({ ...query, flags: toggle(query.flags, flag.id) })
                }
              />
            </li>
          ))}
        </ul>
      </Group>
    </div>
  );
}

function Group({ legend, children }: { legend: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="grid gap-3">
      <h2 id={id} className="text-body font-medium">
        {legend}
      </h2>
      {children}
    </div>
  );
}

function Check({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count: number;
  checked: boolean;
  onChange: () => void;
}) {
  const disabled = count === 0 && !checked;
  return (
    <label
      className={cn(
        "flex min-h-11 items-center gap-3",
        disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer",
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="size-5 shrink-0 accent-foreground"
      />
      <span className="flex-1">{label}</span>
      <span className="text-small text-muted-foreground tabular-nums">
        {count}
      </span>
    </label>
  );
}

const asText = (value: number | undefined) => value?.toString() ?? "";

/** Applied with the button or Enter, so a half-typed number filters nothing. */
function PriceRange({
  range,
  query,
  onChange,
}: {
  range: { min: number; max: number };
  query: Query;
  onChange: (next: Query) => void;
}) {
  // what is being typed; null shows what is in the address
  const [draft, setDraft] = useState<{ min: string; max: string } | null>(null);
  const shown = draft ?? { min: asText(query.min), max: asText(query.max) };

  function type(end: "min" | "max", value: string) {
    setDraft({ ...shown, [end]: value.replace(/\D/g, "").slice(0, 6) });
  }

  function apply(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const read = (value: string) => (value ? Number(value) : undefined);
    let min = read(shown.min);
    let max = read(shown.max);
    if (min !== undefined && max !== undefined && min > max) {
      [min, max] = [max, min];
    }
    onChange({ ...query, min, max });
    setDraft(null);
  }

  return (
    <Group legend="Price (₹)">
      <form onSubmit={apply} className="grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label="Lowest"
            inputMode="numeric"
            placeholder={String(range.min)}
            value={shown.min}
            onChange={(event) => type("min", event.target.value)}
          />
          <TextField
            label="Highest"
            inputMode="numeric"
            placeholder={String(range.max)}
            value={shown.max}
            onChange={(event) => type("max", event.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary" size="sm">
          Apply price
        </Button>
      </form>
    </Group>
  );
}
