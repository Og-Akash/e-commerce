import Image from "next/image";
import Link from "next/link";
import { formatMoney } from "@/lib/money";
import { getCatalogue } from "@/lib/server/catalogue";

export async function Categories() {
  const { categories, products } = await getCatalogue();
  return (
    <section
      id="categories"
      aria-labelledby="categories-title"
      className="screen-section ground-surface"
    >
      <div className="page-wrap grid gap-8 sm:gap-12">
        <h2 id="categories-title" className="text-h2">
          Shop by category
        </h2>
        <ul className="grid gap-12 md:grid-cols-3 md:gap-6">
          {categories.map((category) => {
            // the "from" price is worked out, so it cannot disagree with the grid
            const prices = products
              .filter((product) => product.category === category.id)
              .map((product) => product.price);
            return (
              <li key={category.id}>
                <Link
                  href={`/shop?category=${category.id}`}
                  className="group grid gap-4"
                >
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-2xl bg-background md:aspect-[4/5]">
                    <Image
                      src={category.image.src}
                      alt={category.image.alt}
                      fill
                      sizes="(min-width: 768px) 60vw, 130vw"
                      style={{ objectPosition: category.image.position }}
                      className="object-cover transition-transform duration-[400ms] ease-ui group-hover:scale-[1.03] group-hover:duration-[600ms]"
                    />
                  </span>
                  <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span className="text-title font-medium underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-150 group-hover:decoration-current">
                      {category.name}
                    </span>
                    {prices.length > 0 ? (
                      <span className="tabular-nums">
                        From {formatMoney(Math.min(...prices))}
                      </span>
                    ) : null}
                    <span className="w-full text-small text-muted-foreground">
                      {category.description}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
