import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { closing, mainAction } from "@/data/store";

export function Closing() {
  return (
    <section aria-labelledby="closing-title" className="py-16 sm:py-24">
      <div className="page-wrap grid gap-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="grid gap-3">
            <h2 id="closing-title" className="max-w-[20ch] text-h2">
              {closing.title}
            </h2>
            <p className="max-w-[52ch]">{closing.lead}</p>
          </div>
          <Link
            href={mainAction.href}
            className={buttonVariants({ size: "lg", className: "max-sm:w-full" })}
          >
            {mainAction.label}
          </Link>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface sm:aspect-auto sm:h-[clamp(14rem,40svh,24rem)]">
          <Image
            src={closing.image.src}
            alt={closing.image.alt}
            fill
            sizes="100vw"
            style={{ objectPosition: closing.image.position }}
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
