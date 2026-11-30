import Link from "next/link";
import { ProductTile } from "@/components/shop/product-tile";
import { ProductGrid } from "@/components/store/product-card";
import { buttonVariants } from "@/components/ui/button";
import { hero, products } from "@/data/store";

export function Featured() {
  // the hero has just shown some products, so the grid shows others
  const shown = products
    .filter((product) => !hero.productIds.includes(product.id))
    .slice(0, 4);
  return (
    <section aria-labelledby="featured-title" className="screen-section">
      <div className="page-wrap grid gap-8 sm:gap-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="featured-title" className="text-h2">
            Lamps, textiles and tableware
          </h2>
          <Link
            href="/shop"
            className={buttonVariants({ variant: "secondary" })}
          >
            See all products
          </Link>
        </div>
        <ProductGrid>
          {shown.map((product) => (
            <li key={product.id}>
              <ProductTile product={product} />
            </li>
          ))}
        </ProductGrid>
      </div>
    </section>
  );
}
