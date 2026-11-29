import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/layout-parts";
import { ProductForm } from "@/components/admin/record-forms";
import { photoLibrary } from "@/lib/admin/photos";
import { listCategories } from "@/lib/admin/repository";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  const categories = await listCategories();
  return (
    <>
      <AdminHeader
        title="Add product"
        crumbs={[{ label: "Products", href: "/admin/products" }]}
      />
      <ProductForm
        categories={categories.map(({ id, name }) => ({ id, name }))}
        photos={photoLibrary}
      />
    </>
  );
}
