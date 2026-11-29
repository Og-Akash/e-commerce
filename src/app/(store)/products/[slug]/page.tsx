import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyBox } from "@/components/shop/buy-box";
import { ProductTile } from "@/components/shop/product-tile";
import { Breadcrumbs } from "@/components/store/page-shell";
import { Price } from "@/components/store/price";
import { ProductGrid } from "@/components/store/product-card";
import { SpecList } from "@/components/store/spec-list";
import { StockStatus } from "@/components/store/stock-status";
import { categories, products, shipping } from "@/data/store";
import { formatMoney } from "@/lib/money";

const findProduct = (slug: string) =>
  products.find((product) => product.id === slug);

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = findProduct((await params).slug);
  return product
    ? { title: product.name, description: product.description }
    : { title: "Product not found" };
}

export default async function ProductPage({
  params,
}: PageProps<"/products/[slug]">) {
  const product = findProduct((await params).slug);
  if (!product) notFound();

  const category = categories.find((c) => c.id === product.category)!;
  const others = products.filter((other) => other.id !== product.id);
  // same category first, topped up from the rest
  const related = [
    ...others.filter((other) => other.category === product.category),
    ...others.filter((other) => other.category !== product.category),
  ].slice(0, 4);

  return (
    <div className="page-wrap grid gap-16 pt-6 pb-16 sm:gap-24 sm:pb-24">
      <div className="grid gap-4">
        <Breadcrumbs
          items={[
            { label: "Shop", href: "/shop" },
            { label: category.name, href: `/shop?category=${category.id}` },
          ]}
          current={product.name}
        />
        <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-6">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface">
            <Image
              src={product.image.src}
              alt={product.image.alt}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1024px) 90vw, 180vw"
              style={{ objectPosition: product.image.position }}
              className="object-cover"
            />
          </div>
          <div className="grid content-start gap-8 lg:pl-12">
            <div className="grid gap-3">
              <h1 className="text-h2">{product.name}</h1>
              <Price
                amount={product.price}
                compareAt={product.compareAt}
                size="lg"
              />
              <StockStatus stock={product.stock} />
            </div>
            <p className="max-w-[52ch]">{product.description}</p>
            <BuyBox product={product} />
            <SpecList items={product.specs} />
            <p className="text-small">
              Free standard delivery on orders of{" "}
              {formatMoney(shipping.freeFrom)} or more.{" "}
              <Link href="/delivery" className="underline underline-offset-4">
                Delivery and returns
              </Link>
            </p>
          </div>
        </div>
      </div>
      <section aria-labelledby="related-title" className="grid gap-8">
        <h2 id="related-title" className="text-h3">
          More for your home
        </h2>
        <ProductGrid>
          {related.map((other) => (
            <li key={other.id}>
              <ProductTile product={other} />
            </li>
          ))}
        </ProductGrid>
      </section>
    </div>
  );
}
