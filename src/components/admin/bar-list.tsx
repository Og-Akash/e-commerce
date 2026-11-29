/** Ranked amounts. The figure is written out; the bar only helps compare. */
export function BarList({
  items,
}: {
  items: { id: string; label: string; value: number; text: string }[];
}) {
  const highest = Math.max(...items.map((item) => item.value), 1);
  return (
    <ul className="grid gap-4">
      {items.map((item) => (
        <li key={item.id} className="grid gap-1.5 text-small">
          <span className="flex flex-wrap justify-between gap-x-4">
            <span>{item.label}</span>
            <span className="tabular-nums">{item.text}</span>
          </span>
          <span aria-hidden className="h-2 rounded-xs bg-surface">
            <span
              className="block h-full rounded-xs bg-foreground"
              style={{ width: `${(item.value / highest) * 100}%` }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}
