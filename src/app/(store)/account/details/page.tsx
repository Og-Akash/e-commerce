import type { Metadata } from "next";
import { Details } from "@/components/account/details";

export const metadata: Metadata = { title: "Your profile" };

export default function Page() {
  return <Details />;
}
