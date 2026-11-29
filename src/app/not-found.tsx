import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

/** Addresses that match no route at all. */
export default function NotFound() {
  return (
    <main className="page-wrap grid flex-1 content-center justify-items-start gap-6 py-24">
      <h1 className="text-h2">We can’t find that page</h1>
      <p>The address may be wrong, or the page has moved.</p>
      <Link href="/" className={buttonVariants()}>
        Go to the home page
      </Link>
    </main>
  );
}
