import { Truck, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { buttonVariants } from "@/components/ui/button";
import { hero, mainAction, type Photo } from "@/data/store";
import { heroPicks } from "@/lib/hero-picks";
import { formatMoney } from "@/lib/money";
import { getCatalogue, getShipping } from "@/lib/server/catalogue";
import { cn } from "@/lib/utils";

const step = (n: number) => ({ "--enter-step": n }) as CSSProperties;

/** A photograph that opens what it shows, with its name and price below. */
function Tile({
  href,
  image,
  name,
  price,
  sizes,
  main,
  className,
}: {
  href: string;
  image: Photo;
  name: string;
  price?: string;
  sizes: string;
  main?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group flex min-h-0 min-w-0 flex-col gap-3", className)}
    >
      <span
        className={cn(
          "relative block overflow-hidden rounded-2xl bg-surface sm:aspect-auto sm:flex-1",
          main ? "aspect-[4/5]" : "aspect-[3/4]",
        )}
      >
        {/* the entrance and the hover zoom sit on separate elements */}
        <span className="enter-media absolute inset-0">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes={sizes}
            loading="eager"
            fetchPriority={main ? "high" : "auto"}
            style={{ objectPosition: image.position }}
            className="object-cover transition-transform duration-[400ms] ease-ui group-hover:scale-[1.03] group-hover:duration-[600ms]"
          />
        </span>
      </span>
      <span className="flex flex-col gap-x-4 gap-y-1 text-small xl:flex-row xl:items-baseline xl:justify-between">
        <span className="font-medium underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-150 group-hover:decoration-current">
          {name}
        </span>
        {price ? (
          <span className="shrink-0 tabular-nums">{price}</span>
        ) : null}
      </span>
    </Link>
  );
}

/**
 * Words on the left, three things to buy on the right: one photograph for each
 * category. From 1024px it fills the first screen; below that it stacks.
 */
export async function Hero() {
  const [{ categories, products }, shipping] = await Promise.all([
    getCatalogue(),
    getShipping(),
  ]);
  // prices are worked out, so the hero cannot disagree with the shop
  const lowest = (list: { price: number }[]) =>
    list.length > 0
      ? formatMoney(Math.min(...list.map((product) => product.price)))
      : undefined;
  const cheapest = lowest(products);
  const feature = categories.find((c) => c.id === hero.feature.category);
  const featureFrom = lowest(
    products.filter((product) => product.category === feature?.id),
  );
  const express = shipping.methods[1];
  const perks = [
    {
      icon: Truck,
      title: "Free standard delivery",
      detail: `On orders from ${formatMoney(shipping.freeFrom)}`,
    },
    { icon: Zap, title: express.name, detail: `In ${express.time}` },
  ];

  return (
    <section
      aria-labelledby="hero-title"
      className="page-wrap grid grid-cols-[minmax(0,1fr)] gap-8 py-8 sm:py-12 lg:h-[calc(100svh-var(--header-height)-1px)] lg:min-h-[38rem] lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] lg:gap-6 lg:py-8"
    >
      <div className="flex flex-col gap-8 lg:col-span-5 lg:pr-6">
        <div className="grid gap-6 lg:my-auto">
          <h1 id="hero-title" className="enter-title max-w-[16ch] text-h1">
            {hero.title}
          </h1>
          <p className="enter-follow max-w-[40ch] text-lead">
            {hero.lead}
            {cheapest ? ` Prices from ${cheapest}.` : null}
          </p>
          <div
            className="enter-follow flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            style={step(1)}
          >
            <Link
              href={mainAction.href}
              className={buttonVariants({ size: "lg" })}
            >
              {mainAction.label}
            </Link>
            <Link
              href={hero.secondary.href}
              className={buttonVariants({ variant: "secondary", size: "lg" })}
            >
              {hero.secondary.label}
            </Link>
          </div>
        </div>
        <ul
          className="enter-follow hidden gap-4 lg:grid xl:grid-cols-2"
          style={step(2)}
        >
          {perks.map(({ icon: Icon, title, detail }) => (
            <li key={title} className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface">
                <Icon aria-hidden className="size-4" />
              </span>
              <span className="text-small">
                <span className="block font-medium">{title}</span>
                <span className="block text-muted-foreground">{detail}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:h-[36rem] sm:grid-cols-5 sm:grid-rows-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-4 lg:col-span-7 lg:h-auto lg:min-h-0 lg:gap-6">
        <Tile
          main
          href={feature ? `/shop?category=${feature.id}` : "/shop"}
          image={hero.feature.image}
          name={hero.feature.name}
          price={featureFrom ? `From ${featureFrom}` : undefined}
          sizes="(min-width: 640px) 80vw, 100vw"
          className="col-span-2 sm:col-span-3 sm:row-span-2"
        />
        {heroPicks(products).map((product) => (
          <Tile
            key={product.id}
            href={`/products/${product.id}`}
            image={product.image}
            name={product.name}
            price={formatMoney(product.price)}
            sizes="(min-width: 640px) 30vw, 50vw"
            className="sm:col-span-2"
          />
        ))}
      </div>
    </section>
  );
}
