import { SessionProvider } from "next-auth/react";
import { CartProvider } from "@/components/shell/cart-provider";
import { StoreFooter } from "@/components/shell/store-footer";
import { StoreDataProvider } from "@/components/shell/store-data";
import { StoreHeader } from "@/components/shell/store-header";
import { getCatalogue, getShipping } from "@/lib/server/catalogue";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const [{ categories, products }, shipping] = await Promise.all([
    getCatalogue(),
    getShipping(),
  ]);
  // the browser is sent only what the cart and checkout use
  const cartProducts = products.map(
    ({ id, name, detail, price, image, max }) => ({
      id,
      name,
      detail,
      price,
      image,
      max,
    }),
  );

  return (
    <SessionProvider>
      <StoreDataProvider products={cartProducts} shipping={shipping}>
        <CartProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-30 focus:rounded-lg focus:bg-foreground focus:px-4 focus:py-3 focus:text-background"
          >
            Skip to content
          </a>
          <StoreHeader categories={categories} products={products} />
          <main id="main" tabIndex={-1} className="flex-1">
            {children}
          </main>
          <StoreFooter />
        </CartProvider>
      </StoreDataProvider>
    </SessionProvider>
  );
}
