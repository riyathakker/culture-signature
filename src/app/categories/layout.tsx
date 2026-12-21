import type { Metadata } from "next";
import { translate } from "@/lib/translate";

export const metadata: Metadata = {
  title: translate("seo.pages.categories"),
  description: translate("seo.descriptions.categories"),
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
