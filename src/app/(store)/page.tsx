import { Bedding } from "@/components/landing/bedding";
import { Categories } from "@/components/landing/categories";
import { Closing } from "@/components/landing/closing";
import { Delivery } from "@/components/landing/delivery";
import { Featured } from "@/components/landing/featured";
import { Hero } from "@/components/landing/hero";
import { Statement } from "@/components/landing/statement";

export default function Home() {
  return (
    <>
      <Hero />
      <Featured />
      <Categories />
      <Statement />
      <Bedding />
      <Delivery />
      <Closing />
    </>
  );
}
