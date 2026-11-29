import type { Metadata } from "next";
import { ShoppingBag } from "lucide-react";
import { ProductCard, ProductGrid } from "@/components/store/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import credits from "../../../public/photos/credits.json";
import { products } from "./sample-data";
import { Section } from "./section";
import { StoreDemo } from "./store-demo";

export const metadata: Metadata = {
  title: "Design system",
  description: "Colour, type and store components for the Storefront interface.",
  robots: { index: false },
};

const colours = [
  { token: "background", value: "#f7f7f5", use: "Page", chip: "bg-background" },
  { token: "surface", value: "#ebebe8", use: "Photo wells, panels", chip: "bg-surface" },
  { token: "raised", value: "#ffffff", use: "Fields, popovers", chip: "bg-raised" },
  { token: "foreground", value: "#000000", use: "Text", chip: "bg-foreground" },
  { token: "muted-foreground", value: "#666662", use: "Details, meta", chip: "bg-muted-foreground" },
  { token: "primary", value: "#d0106f", use: "Main action, focus, sale mark", chip: "bg-primary" },
  { token: "destructive", value: "error mix", use: "Errors, removal", chip: "bg-destructive" },
  { token: "input", value: "46% ink", use: "Field edges", chip: "bg-input" },
];

const type = [
  { token: "text-h1", spec: "38 to 72px", sample: "Chairs and lamps", className: "text-h1" },
  { token: "text-h2", spec: "30 to 48px", sample: "New this season", className: "text-h2" },
  { token: "text-h3", spec: "24 to 28px", sample: "Velvet-seat dining chair", className: "text-h3" },
  { token: "text-title", spec: "18 to 20px, 500", sample: "Order summary", className: "text-title font-medium" },
  { token: "text-lead", spec: "18 to 20px", sample: "A line under a page heading.", className: "text-lead" },
  { token: "text-body", spec: "16px", sample: "Anything people read, descriptions included.", className: "text-body" },
  { token: "text-small", spec: "14px", sample: "Labels, product details, stock lines.", className: "text-small" },
  { token: "text-label", spec: "13px, 500", sample: "Badges and meta. The smallest size.", className: "text-label font-medium" },
];

const spacing = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128];

const radii = [
  { label: "8px, controls", className: "rounded-lg" },
  { label: "12px, panels", className: "rounded-xl" },
  { label: "20px, cards and photos", className: "rounded-2xl" },
];

export default function DesignSystemPage() {
  return (
    <>
      <StoreDemo>
        <div className="page-wrap pt-16 sm:pt-24">
          <h1 className="max-w-[14ch] text-h1">Storefront design system</h1>
          <p className="mt-6 max-w-[52ch] text-lead">
            Neutral surfaces, one pink accent and one typeface, so the product
            photographs supply the colour.
          </p>
        </div>

        <Section id="colour" title="Colour">
          <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {colours.map((colour) => (
              <li key={colour.token} className="grid content-start gap-1">
                <div
                  className={`mb-2 h-24 rounded-xl border border-border-strong ${colour.chip}`}
                />
                <p className="font-medium">{colour.token}</p>
                <p className="text-small text-muted-foreground">
                  {colour.value}. {colour.use}
                </p>
              </li>
            ))}
          </ul>
          <div className="ground-inverse grid justify-items-start gap-4 rounded-2xl p-8">
            <h3 className="text-h3">Inverse ground</h3>
            <p className="max-w-[52ch] text-muted-foreground">
              Add the ground-inverse class to a footer or a single band. Every
              component inside takes the new colours.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button>Shop new arrivals</Button>
              <Button variant="secondary">See all lamps</Button>
            </div>
          </div>
        </Section>

        <Section id="type" title="Type: Figtree">
          <dl className="grid">
            {type.map((row) => (
              <div
                key={row.token}
                className="grid gap-2 border-b py-6 first:pt-0 md:grid-cols-[14rem_minmax(0,1fr)] md:items-baseline md:gap-6"
              >
                <dt className="text-small text-muted-foreground">
                  <span className="font-medium text-foreground">{row.token}</span>
                  <br />
                  {row.spec}
                </dt>
                <dd className={row.className}>{row.sample}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="shape" title="Spacing and radius">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-6">
            <ul className="grid content-start gap-2">
              {spacing.map((px) => (
                <li key={px} className="flex items-center gap-4 text-small tabular-nums">
                  <span className="w-12">{px}px</span>
                  <span className="h-3 rounded-xs bg-foreground" style={{ width: px }} />
                </li>
              ))}
            </ul>
            <ul className="grid grid-cols-3 content-start gap-3 sm:gap-6">
              {radii.map((radius) => (
                <li key={radius.label} className="grid content-start gap-3">
                  <div className={`aspect-square border border-border-strong bg-surface ${radius.className}`} />
                  <p className="text-small">{radius.label}</p>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section
          id="buttons"
          title="Buttons and badges"
          note="One filled button marks the main action in a view. Every other action is secondary."
        >
          <div className="grid gap-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button>Add to cart</Button>
              <Button variant="secondary">Save for later</Button>
              <Button variant="ghost">Clear filters</Button>
              <Button variant="destructive">Delete address</Button>
              <Button variant="link">Size guide</Button>
              <Button disabled>Sold out</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="secondary" size="sm">Small, 36px</Button>
              <Button variant="secondary">Default, 44px</Button>
              <Button variant="secondary" size="lg">Large, 48px</Button>
              <Button variant="secondary" size="icon" aria-label="Open cart">
                <ShoppingBag aria-hidden />
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge>Restocked</Badge>
              <Badge variant="solid">New</Badge>
              <Badge variant="outline">Pre-order</Badge>
              <Badge variant="sale">Sale</Badge>
            </div>
          </div>
        </Section>

        <Section id="products" title="Product grid">
          <ProductGrid>
            {products.map((product) => (
              <li key={product.name}>
                <ProductCard product={product} />
              </li>
            ))}
          </ProductGrid>
        </Section>
      </StoreDemo>

      <footer className="ground-inverse">
        <div className="page-wrap grid gap-6 py-12">
          <p className="text-h3">Storefront</p>
          {/* the licences require author, licence and source for each photograph */}
          <details className="text-small">
            <summary className="flex min-h-11 w-fit cursor-pointer items-center underline underline-offset-4">
              Photographs via Wikimedia Commons, resized and cropped
            </summary>
            <ul className="mt-3 grid gap-2 text-muted-foreground">
              {credits.photos.map((photo) => (
                <li key={photo.id}>
                  <a className="underline underline-offset-4" href={photo.page}>
                    Photograph by {photo.by}
                  </a>
                  ,{" "}
                  <a className="underline underline-offset-4" href={photo.licenceUrl}>
                    {photo.licence}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </footer>
    </>
  );
}
