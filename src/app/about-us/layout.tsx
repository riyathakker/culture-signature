import type { Metadata } from "next";
import { translate } from "@/lib/translate";

export const metadata: Metadata = {
  title: translate("seo.pages.aboutUs"),
  description: translate("seo.descriptions.aboutUs"),
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
