import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/layout-parts";
import { CourierForm } from "@/components/admin/record-forms";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Add courier" };

export default async function NewCourierPage() {
  await requireAdmin();
  return (
    <>
      <AdminHeader
        title="Add courier"
        crumbs={[{ label: "Couriers", href: "/admin/couriers" }]}
      />
      <CourierForm />
    </>
  );
}
