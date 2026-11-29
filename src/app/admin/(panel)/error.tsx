"use client";

import { EmptyState } from "@/components/store/empty-state";
import { Button } from "@/components/ui/button";

export default function AdminError({
  unstable_retry,
}: {
  unstable_retry: () => void;
}) {
  return (
    <EmptyState
      title="Something went wrong"
      action={<Button onClick={() => unstable_retry()}>Try again</Button>}
    >
      The page or your last change didn’t go through. Check the record before
      you repeat a change.
    </EmptyState>
  );
}
