export default function Loading() {
  return (
    <div role="status" className="min-h-[60svh]">
      <span className="sr-only">Loading</span>
      <div aria-hidden className="grid animate-pulse gap-6">
        <div className="h-9 w-48 rounded-lg bg-surface" />
        <div className="h-28 rounded-xl bg-surface" />
        <div className="h-72 rounded-xl bg-surface" />
      </div>
    </div>
  );
}
