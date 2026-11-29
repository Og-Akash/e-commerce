import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/layout-parts";
import { CategoryForm } from "@/components/admin/record-forms";
import { requireAdmin } from "@/lib/admin/auth";
import { photoLibrary } from "@/lib/admin/photos";

export const metadata: Metadata = { title: "Add category" };

export default async function NewCategoryPage() {
  await requireAdmin();
  return (
    <>
      <AdminHeader
        title="Add category"
        crumbs={[{ label: "Categories", href: "/admin/categories" }]}
      />
      <CategoryForm photos={photoLibrary} />
    </>
  );
}
