"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";
import { signOutAdmin } from "@/app/admin/actions/auth";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const [leaving, setLeaving] = useState(false);
  return (
    <Button
      variant="secondary"
      size="sm"
      disabled={leaving}
      onClick={async () => {
        setLeaving(true);
        await signOutAdmin();
        // a full load drops the admin pages held in the browser's memory
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/admin/login");
      }}
    >
      <LogOut aria-hidden />
      Sign out
    </Button>
  );
}
