import type { Metadata } from "next";
import { translate } from "@/lib/translate";

export const metadata: Metadata = {
  title: translate("seo.pages.privacy"),
  description: translate("seo.descriptions.privacy"),
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
