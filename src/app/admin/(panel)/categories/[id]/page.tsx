import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteCategory } from "@/app/admin/actions/catalogue";
import { DeleteRecord } from "@/components/admin/form-parts";
import { AdminHeader } from "@/components/admin/layout-parts";
import { CategoryForm } from "@/components/admin/record-forms";
import { photoLibrary } from "@/lib/admin/photos";
import { getCategory } from "@/lib/admin/repository";

export const metadata: Metadata = { title: "Edit category" };

export default async function EditCategoryPage({
  params,
}: PageProps<"/admin/categories/[id]">) {
  const category = await getCategory((await params).id);
  if (!category) notFound();
  return (
    <>
      <AdminHeader
        title={category.name}
        crumbs={[{ label: "Categories", href: "/admin/categories" }]}
      />
      <CategoryForm key={category.id} category={category} photos={photoLibrary} />
      <DeleteRecord
        key={`delete-${category.id}`}
        action={deleteCategory.bind(null, category.id)}
        noun="category"
        name={category.name}
      />
    </>
  );
}
