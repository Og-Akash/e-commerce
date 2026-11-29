import type { Metadata } from "next";
import Image from "next/image";
import { Prose } from "@/components/info/prose";
import { PageShell } from "@/components/store/page-shell";
import { bedroom, store } from "@/data/store";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <PageShell
      title={`About ${store.name}`}
      className="grid items-start gap-12 lg:grid-cols-2 lg:gap-6"
    >
      <div className="lg:pr-12">
        <Prose
          sections={[
            {
              title: "What we sell",
              text: "Lamps, throws, cushions, bedding and tableware for the home, sold online.",
            },
            {
              title: "About this page",
              text: `${store.name} is a demo store. Replace this page with your own story: who runs the shop, where the goods come from and why you chose them.`,
            },
          ]}
        />
      </div>
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface">
        <Image
          src={bedroom.image.src}
          alt={bedroom.image.alt}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
    </PageShell>
  );
}
