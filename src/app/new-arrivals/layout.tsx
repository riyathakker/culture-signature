import type { Metadata } from "next";
import { translate } from "@/lib/translate";

export const metadata: Metadata = {
  title: translate("seo.pages.newArrivals"),
  description: translate("seo.descriptions.newArrivals"),
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
