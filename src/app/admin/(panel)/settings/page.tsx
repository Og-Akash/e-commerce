import type { Metadata } from "next";
import { AdminHeader, Panel } from "@/components/admin/layout-parts";
import { DeliveryForm } from "@/components/admin/record-forms";
import { SpecList } from "@/components/store/spec-list";
import { requireAdmin } from "@/lib/admin/auth";
import { getDeliverySettings } from "@/lib/admin/repository";
import { SESSION_SECONDS } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { email } = await requireAdmin();
  const delivery = await getDeliverySettings();
  return (
    <>
      <AdminHeader title="Settings" />
      <Panel title="Delivery rates">
        <DeliveryForm settings={delivery} />
      </Panel>
      <Panel title="Admin sign-in">
        <SpecList
          items={[
            { term: "Admin email", value: email },
            {
              term: "Session length",
              value: `${SESSION_SECONDS / 3600} hours`,
            },
          ]}
        />
        <p className="max-w-[62ch] text-small">
          The email and password come from the server’s environment variables.
          To change them, edit those and restart. A new password signs out every
          session.
        </p>
      </Panel>
    </>
  );
}
