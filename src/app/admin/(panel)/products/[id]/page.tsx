import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteProduct } from "@/app/admin/actions/catalogue";
import { DeleteRecord } from "@/components/admin/form-parts";
import { AdminHeader } from "@/components/admin/layout-parts";
import { ProductForm } from "@/components/admin/record-forms";
import { photoLibrary } from "@/lib/admin/photos";
import { getProduct, listCategories } from "@/lib/admin/repository";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({
  params,
}: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getProduct(id),
    listCategories(),
  ]);
  if (!product) notFound();
  return (
    <>
      <AdminHeader
        title={product.name}
        crumbs={[{ label: "Products", href: "/admin/products" }]}
      />
      {/* keyed so one record’s fields and messages never show on another */}
      <ProductForm
        key={product.id}
        product={product}
        categories={categories.map(({ id, name }) => ({ id, name }))}
        photos={photoLibrary}
      />
      <DeleteRecord
        key={`delete-${product.id}`}
        action={deleteProduct.bind(null, product.id)}
        noun="product"
        name={product.name}
      />
    </>
  );
}
