import Link from "next/link";
import { PageShell } from "@/components/store/page-shell";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <PageShell
      title="We can’t find that page"
      lead="The address may be wrong, or the product is no longer sold."
    >
      <Link href="/shop" className={buttonVariants()}>
        Shop the collection
      </Link>
    </PageShell>
  );
}
