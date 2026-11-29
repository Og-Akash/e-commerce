"use client";

import { useState, type KeyboardEvent } from "react";
import { formatMoney } from "@/lib/money";
import { plural } from "@/lib/admin/format";
import { cn } from "@/lib/utils";

type Point = { label: string; tick: string; revenue: number; orders: number };

const axisMoney = (minor: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(minor / 100);

/** Rounds up to 1, 2, 2.5 or 5 times a power of ten, so gridlines read easily. */
function niceStep(raw: number) {
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].find((m) => m * power >= raw)! * power;
}

const GRIDLINES = 4;

/**
 * Revenue over time. One series, drawn in ink, so it needs no legend and spends
 * none of the accent. Point at a bar, or focus the chart and use the arrow keys.
 * The same figures are in the table underneath.
 */
export function RevenueChart({ data }: { data: Point[] }) {
  const [active, setActive] = useState<number | null>(null);
  const highest = Math.max(...data.map((point) => point.revenue), 100);
  const step = niceStep(highest / GRIDLINES);
  const top = step * GRIDLINES;
  const shown = active === null ? null : data[active];
  const middle = Math.floor((data.length - 1) / 2);

  function onKeyDown(event: KeyboardEvent) {
    const last = data.length - 1;
    const from = active ?? last;
    const to = {
      ArrowLeft: Math.max(0, from - 1),
      ArrowRight: Math.min(last, from + 1),
      Home: 0,
      End: last,
    }[event.key];
    if (event.key === "Escape") setActive(null);
    if (to === undefined) return;
    event.preventDefault();
    setActive(to);
  }

  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-2 text-label text-muted-foreground">
        <div aria-hidden className="relative h-56">
          {Array.from({ length: GRIDLINES + 1 }, (_, i) => (
            <span
              key={i}
              className="absolute right-0 translate-y-1/2 tabular-nums"
              style={{ bottom: `${(i / GRIDLINES) * 100}%` }}
            >
              {axisMoney(step * i)}
            </span>
          ))}
        </div>
        <div
          role="group"
          aria-label="Revenue chart. Use the left and right arrow keys to read each bar."
          tabIndex={0}
          onKeyDown={onKeyDown}
          onFocus={() => setActive((current) => current ?? data.length - 1)}
          onBlur={() => setActive(null)}
          onPointerLeave={() => setActive(null)}
          className="relative h-56"
        >
          {Array.from({ length: GRIDLINES + 1 }, (_, i) => (
            <span
              key={i}
              aria-hidden
              className={cn(
                "absolute inset-x-0 border-t",
                i === 0 && "border-border-strong",
              )}
              style={{ bottom: `${(i / GRIDLINES) * 100}%` }}
            />
          ))}
          <div aria-hidden className="absolute inset-0 flex gap-0.5">
            {data.map((point, index) => (
              // the whole column is the hit area, not just the bar
              <div
                key={point.label}
                onPointerEnter={() => setActive(index)}
                onPointerDown={() => setActive(index)}
                className={cn(
                  "flex h-full min-w-0 flex-1 items-end justify-center",
                  active === index && "bg-accent",
                )}
              >
                <div
                  className={cn(
                    "w-full max-w-10 rounded-t-xs",
                    active === null || active === index
                      ? "bg-foreground"
                      : "bg-foreground/40",
                  )}
                  style={{ height: `${(point.revenue / top) * 100}%` }}
                />
              </div>
            ))}
          </div>
          {shown ? (
            <div
              className="pointer-events-none absolute top-0 z-10 grid w-max max-w-full gap-0.5 rounded-lg border border-border-strong bg-raised px-3 py-2 text-small text-foreground"
              style={
                // beside the bar, on whichever side has the room
                active! < data.length / 2
                  ? { left: `${((active! + 1) / data.length) * 100}%` }
                  : { right: `${(1 - active! / data.length) * 100}%` }
              }
            >
              <span className="font-medium tabular-nums">
                {formatMoney(shown.revenue)}
              </span>
              <span>{plural(shown.orders, "order")}</span>
              <span className="text-muted-foreground">{shown.label}</span>
            </div>
          ) : null}
          <p role="status" className="sr-only">
            {shown
              ? `${shown.label}: ${formatMoney(shown.revenue)}, ${plural(shown.orders, "order")}`
              : ""}
          </p>
        </div>
        <div aria-hidden className="col-start-2 flex justify-between pt-2">
          <span>{data[0]?.tick}</span>
          <span>{data[middle]?.tick}</span>
          <span>{data.at(-1)?.tick}</span>
        </div>
      </div>
      <details>
        <summary className="flex min-h-11 w-fit cursor-pointer items-center text-small underline underline-offset-4">
          Show as a table
        </summary>
        <div className="max-h-72 overflow-auto">
          <table className="w-full text-small">
            <caption className="sr-only">Revenue and orders by period</caption>
            <thead>
              <tr className="border-b border-border-strong text-muted-foreground">
                <th scope="col" className="py-2 text-left font-medium">Period</th>
                <th scope="col" className="py-2 text-right font-medium">Orders</th>
                <th scope="col" className="py-2 text-right font-medium">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {data.map((point) => (
                <tr key={point.label} className="border-b last:border-0">
                  <th scope="row" className="py-2 text-left font-normal">{point.label}</th>
                  <td className="py-2 text-right tabular-nums">{point.orders}</td>
                  <td className="py-2 text-right tabular-nums">
                    {formatMoney(point.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
