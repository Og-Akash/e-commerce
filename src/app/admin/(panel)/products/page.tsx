import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Notice,
  paginate,
  Pagination,
  param,
  SearchForm,
  withParams,
} from "@/components/admin/filters";
import { AdminHeader } from "@/components/admin/layout-parts";
import { Cell, DataTable, Row, rowLinkClass } from "@/components/admin/table";
import { Price } from "@/components/store/price";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { SelectField } from "@/components/ui/field";
import { listCategories, listProducts } from "@/lib/admin/repository";
import { LOW_STOCK } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage({
  searchParams,
}: PageProps<"/admin/products">) {
  const search = await searchParams;
  const q = param(search.q).trim();
  const category = param(search.category);
  const status = param(search.status);
  const [products, categories] = await Promise.all([
    listProducts(),
    listCategories(),
  ]);

  const filtered = products.filter(
    (product) =>
      product.name.toLowerCase().includes(q.toLowerCase()) &&
      (!category || product.categoryId === category) &&
      (!status || product.status === status),
  );
  const { rows, ...page } = paginate(filtered, param(search.page));
  const categoryName = (id: string) =>
    categories.find((c) => c.id === id)?.name ?? "None";

  return (
    <>
      <AdminHeader
        title="Products"
        lead="Prices, stock and what is meant to be on sale."
        action={
          <Link href="/admin/products/new" className={buttonVariants()}>
            Add product
          </Link>
        }
      />
      <Notice notice={param(search.notice)} noun="Product" />
      <SearchForm path="/admin/products" query={q} label="Product name">
        <SelectField
          label="Category"
          name="category"
          defaultValue={category}
          className="min-w-40"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Status"
          name="status"
          defaultValue={status}
          className="min-w-36"
        >
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
        </SelectField>
      </SearchForm>
      {rows.length ? (
        <DataTable
          label="Products"
          columns={[
            { label: "Product" },
            { label: "Category" },
            { label: "Status" },
            { label: "Stock", numeric: true },
            { label: "Price", numeric: true },
          ]}
        >
          {rows.map((product) => (
            <Row key={product.id}>
              <Cell>
                <span className="flex min-w-56 items-center gap-3">
                  <span className="relative aspect-[4/5] w-10 shrink-0 overflow-hidden rounded-lg bg-surface">
                    <Image
                      src={product.image.src}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </span>
                  <Link
                    href={`/admin/products/${product.id}`}
                    className={rowLinkClass}
                  >
                    {product.name}
                  </Link>
                </span>
              </Cell>
              <Cell>{categoryName(product.categoryId)}</Cell>
              <Cell>
                <Badge variant={product.status === "draft" ? "outline" : "default"}>
                  {product.status === "draft" ? "Draft" : "Active"}
                </Badge>
              </Cell>
              <Cell numeric>
                {product.stock === 0
                  ? "Sold out"
                  : product.stock <= LOW_STOCK
                    ? `${product.stock}, low`
                    : product.stock}
              </Cell>
              <Cell numeric>
                <Price
                  amount={product.price}
                  compareAt={product.compareAt}
                  size="sm"
                />
              </Cell>
            </Row>
          ))}
        </DataTable>
      ) : (
        <p>No products match these filters.</p>
      )}
      <Pagination
        {...page}
        noun={page.total === 1 ? "product" : "products"}
        hrefFor={(number) =>
          withParams("/admin/products", { q, category, status, page: number })
        }
      />
    </>
  );
}
