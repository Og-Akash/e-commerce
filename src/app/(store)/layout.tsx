import { SessionProvider } from "next-auth/react";
import { CartProvider } from "@/components/shell/cart-provider";
import { StoreFooter } from "@/components/shell/store-footer";
import { StoreHeader } from "@/components/shell/store-header";

export default function StoreLayout({ children }: LayoutProps<"/">) {
  return (
    <SessionProvider>
      <CartProvider>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-30 focus:rounded-lg focus:bg-foreground focus:px-4 focus:py-3 focus:text-background"
        >
          Skip to content
        </a>
        <StoreHeader />
        <main id="main" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <StoreFooter />
      </CartProvider>
    </SessionProvider>
  );
}
