import Link from "next/link";
import { store } from "@/data/store";
import { getCatalogue } from "@/lib/server/catalogue";
import credits from "../../../public/photos/credits.json";
import { Mark } from "./mark";
import { Newsletter } from "./newsletter";

const otherColumns = [
  {
    title: "Help",
    links: [
      { label: "Delivery and returns", href: "/delivery" },
      { label: "Questions", href: "/faq" },
      { label: "Contact", href: "/contact" },
      { label: "Your orders", href: "/account/orders" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
] as const;

export async function StoreFooter() {
  const { categories } = await getCatalogue();
  const columns = [
    {
      title: "Shop",
      links: [
        { label: "All products", href: "/shop" },
        ...categories.map((category) => ({
          label: category.name,
          href: `/shop?category=${category.id}`,
        })),
      ],
    },
    ...otherColumns,
  ];
  return (
    <footer className="ground-surface">
      <div className="page-wrap grid grid-cols-2 gap-x-6 gap-y-10 py-16 sm:grid-cols-3 lg:grid-cols-12">
        <div className="col-span-2 grid content-start gap-3 sm:col-span-3 lg:col-span-3">
          <p className="flex items-center gap-2 text-title font-semibold tracking-tight">
            <Mark />
            {store.name}
          </p>
          <p className="max-w-[28ch] text-muted-foreground">
            {store.description}
          </p>
        </div>
        {columns.map((column) => (
          <nav
            key={column.title}
            aria-label={column.title}
            className="content-start lg:col-span-2"
          >
            <h2 className="text-small font-medium">{column.title}</h2>
            <ul>
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 items-center underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-150 hover:decoration-current"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="col-span-2 sm:col-span-3 lg:col-span-3">
          <Newsletter />
        </div>
      </div>
      <div className="page-wrap flex flex-wrap items-start justify-between gap-x-8 gap-y-2 border-t py-4 text-small">
        <p className="flex min-h-11 items-center">
          © {store.year} {store.name}. A demo store: nothing is really sold.
        </p>
        <details>
          {/* the licences require author, licence and source for each photograph */}
          <summary className="flex min-h-11 w-fit cursor-pointer items-center underline underline-offset-4">
            Photographs via Wikimedia Commons, resized and cropped
          </summary>
          <ul className="grid gap-1 py-3 text-muted-foreground">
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
  );
}
