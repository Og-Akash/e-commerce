import type { Metadata } from "next";
import { Suspense } from "react";
import { PAGE_SIZE } from "@/components/shop/catalogue";
import { ProductTile } from "@/components/shop/product-tile";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { ProductGrid } from "@/components/store/product-card";
import { PageShell } from "@/components/store/page-shell";
import { getCatalogue } from "@/lib/server/catalogue";

export const metadata: Metadata = {
  title: "Shop all products",
  description: "Lamps, textiles and tableware for the home.",
};

export default async function ShopPage() {
  const { categories, products } = await getCatalogue();
  return (
    <PageShell title="Shop all products">
      {/* the prerendered page shows the first page until the address is read */}
      <Suspense
        fallback={
          <div className="lg:grid lg:grid-cols-12 lg:gap-6">
            <ProductGrid className="lg:col-span-9 lg:col-start-4 lg:grid-cols-3">
              {products.slice(0, PAGE_SIZE).map((product) => (
                <li key={product.id}>
                  <ProductTile product={product} />
                </li>
              ))}
            </ProductGrid>
          </div>
        }
      >
        <ShopBrowser categories={categories} products={products} />
      </Suspense>
    </PageShell>
  );
}
