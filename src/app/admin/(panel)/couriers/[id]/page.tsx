import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteCourier } from "@/app/admin/actions/catalogue";
import { DeleteRecord } from "@/components/admin/form-parts";
import { AdminHeader } from "@/components/admin/layout-parts";
import { CourierForm } from "@/components/admin/record-forms";
import { getCourier } from "@/lib/admin/repository";

export const metadata: Metadata = { title: "Edit courier" };

export default async function EditCourierPage({
  params,
}: PageProps<"/admin/couriers/[id]">) {
  const courier = await getCourier((await params).id);
  if (!courier) notFound();
  return (
    <>
      <AdminHeader
        title={courier.name}
        crumbs={[{ label: "Couriers", href: "/admin/couriers" }]}
      />
      <CourierForm key={courier.id} courier={courier} />
      <DeleteRecord
        key={`delete-${courier.id}`}
        action={deleteCourier.bind(null, courier.id)}
        noun="courier"
        name={courier.name}
      />
    </>
  );
}
