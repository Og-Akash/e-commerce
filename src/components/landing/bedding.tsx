import Image from "next/image";
import Link from "next/link";
import { SpecList } from "@/components/store/spec-list";
import { buttonVariants } from "@/components/ui/button";
import { bedroom } from "@/data/store";

export function Bedding() {
  return (
    <section
      id="bedding"
      aria-labelledby="bedding-title"
      className="screen-section ground-surface"
    >
      <div className="page-wrap grid gap-8 lg:grid-cols-2 lg:gap-6">
        <div className="grid content-start justify-items-start gap-8 lg:pr-12">
          <h2 id="bedding-title" className="text-h2">
            {bedroom.title}
          </h2>
          <p className="max-w-[48ch] text-lead">{bedroom.lead}</p>
          <SpecList items={bedroom.details} className="w-full" />
          <Link
            href="/shop?category=textiles"
            className={buttonVariants({
              variant: "secondary",
              className: "max-sm:w-full",
            })}
          >
            {bedroom.action}
          </Link>
        </div>
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-background">
          <Image
            src={bedroom.image.src}
            alt={bedroom.image.alt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
