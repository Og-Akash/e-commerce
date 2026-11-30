import Image from "next/image";
import Link from "next/link";
import { SpecList } from "@/components/store/spec-list";
import { buttonVariants } from "@/components/ui/button";
import { delivery } from "@/data/store";
import { deliveryTerms } from "@/lib/delivery-terms";
import { getShipping } from "@/lib/server/catalogue";

/** The one brand-colour band on the page. */
export async function Delivery() {
  const terms = deliveryTerms(await getShipping());
  return (
    <section
      id="delivery"
      aria-labelledby="delivery-title"
      className="screen-section ground-brand"
    >
      <div className="page-wrap grid gap-8 lg:grid-cols-2 lg:gap-6">
        <div className="grid content-start gap-8 lg:pr-12">
          <h2 id="delivery-title" className="text-h2">
            {delivery.title}
          </h2>
          <p className="max-w-[48ch] text-lead">{delivery.lead}</p>
          <SpecList items={terms} />
          <Link
            href="/delivery"
            className={buttonVariants({
              variant: "secondary",
              className: "justify-self-start max-sm:justify-self-stretch",
            })}
          >
            See delivery and returns
          </Link>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface lg:aspect-square">
          <Image
            src={delivery.image.src}
            alt={delivery.image.alt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
