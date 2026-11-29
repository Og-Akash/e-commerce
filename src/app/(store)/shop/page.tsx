import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductTile } from "@/components/shop/product-tile";
import { ShopBrowser } from "@/components/shop/shop-browser";
import { ProductGrid } from "@/components/store/product-card";
import { PageShell } from "@/components/store/page-shell";
import { products } from "@/data/store";

export const metadata: Metadata = {
  title: "Shop all products",
  description: "Lamps, textiles and tableware for the home.",
};

export default function ShopPage() {
  return (
    <PageShell title="Shop all products">
      {/* the prerendered page lists everything until the address is read */}
      <Suspense
        fallback={
          <ProductGrid>
            {products.map((product) => (
              <li key={product.id}>
                <ProductTile product={product} />
              </li>
            ))}
          </ProductGrid>
        }
      >
        <ShopBrowser />
      </Suspense>
    </PageShell>
  );
}
