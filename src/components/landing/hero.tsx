import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { buttonVariants } from "@/components/ui/button";
import { hero, mainAction } from "@/data/store";

const step = (n: number) => ({ "--enter-step": n }) as CSSProperties;

/** Exactly the first screen: the words, then the photograph down to the fold. */
export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="flex h-[calc(100svh-var(--header-height)-1px)] min-h-[36rem] flex-col"
    >
      <div className="page-wrap grid gap-6 py-6 sm:py-12 lg:grid-cols-12 lg:items-end">
        <h1
          id="hero-title"
          className="enter-title max-w-[18ch] text-h1 lg:col-span-6 xl:col-span-7"
        >
          {hero.title}
        </h1>
        <div className="grid gap-6 lg:col-span-6 lg:col-start-7 xl:col-span-4 xl:col-start-9">
          <p className="enter-follow max-w-[44ch] text-lead">{hero.lead}</p>
          <div
            className="enter-follow flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            style={step(1)}
          >
            <Link href={mainAction.href} className={buttonVariants()}>
              {mainAction.label}
            </Link>
            <Link
              href={hero.secondary.href}
              className={buttonVariants({ variant: "secondary" })}
            >
              {hero.secondary.label}
            </Link>
          </div>
        </div>
      </div>
      <div className="relative min-h-48 flex-1 overflow-hidden">
        <Image
          src={hero.image.src}
          alt={hero.image.alt}
          fill
          sizes="(max-width: 639px) 180vw, 100vw"
          loading="eager"
          fetchPriority="high"
          style={{ objectPosition: hero.image.position }}
          className="enter-media object-cover"
        />
      </div>
    </section>
  );
}
