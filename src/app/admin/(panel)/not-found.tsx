import Link from "next/link";
import { EmptyState } from "@/components/store/empty-state";
import { buttonVariants } from "@/components/ui/button";

export default function AdminNotFound() {
  return (
    <EmptyState
      title="We can’t find that record"
      action={
        <Link href="/admin" className={buttonVariants({ variant: "secondary" })}>
          Go to the overview
        </Link>
      }
    >
      It may have been deleted, or the address is wrong.
    </EmptyState>
  );
}
