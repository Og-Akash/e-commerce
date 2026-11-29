import type { ReactNode } from "react";

export function Section({
  id,
  title,
  note,
  className,
  children,
}: {
  id: string;
  title: string;
  note?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={className}>
      <div className="page-wrap section-space grid gap-8 sm:gap-12">
        <div className="grid gap-3">
          <h2 id={`${id}-title`} className="text-h2">
            {title}
          </h2>
          {note ? <p className="max-w-[62ch]">{note}</p> : null}
        </div>
        {children}
      </div>
    </section>
  );
}
