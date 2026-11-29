import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Notice, param } from "@/components/admin/filters";
import { AdminHeader } from "@/components/admin/layout-parts";
import { Cell, DataTable, Row, rowLinkClass } from "@/components/admin/table";
import { buttonVariants } from "@/components/ui/button";
import { listCategories, listProducts } from "@/lib/admin/repository";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage({
  searchParams,
}: PageProps<"/admin/categories">) {
  const notice = param((await searchParams).notice);
  const [categories, products] = await Promise.all([
    listCategories(),
    listProducts(),
  ]);
  return (
    <>
      <AdminHeader
        title="Categories"
        lead="How the catalogue is grouped."
        action={
          <Link href="/admin/categories/new" className={buttonVariants()}>
            Add category
          </Link>
        }
      />
      <Notice notice={notice} noun="Category" />
      {categories.length ? (
        <DataTable
          label="Categories"
          columns={[
            { label: "Category" },
            { label: "Description" },
            { label: "Products", numeric: true },
          ]}
        >
          {categories.map((category) => (
            <Row key={category.id}>
              <Cell>
                <span className="flex items-center gap-3">
                  <span className="relative aspect-[4/5] w-10 shrink-0 overflow-hidden rounded-lg bg-surface">
                    <Image
                      src={category.image.src}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </span>
                  <Link
                    href={`/admin/categories/${category.id}`}
                    className={rowLinkClass}
                  >
                    {category.name}
                  </Link>
                </span>
              </Cell>
              <Cell className="min-w-48">{category.description}</Cell>
              <Cell numeric>
                {products.filter((p) => p.categoryId === category.id).length}
              </Cell>
            </Row>
          ))}
        </DataTable>
      ) : (
        <p>No categories yet. Add one before you add products.</p>
      )}
    </>
  );
}
