import type { Metadata } from "next";
import { translate } from "@/lib/translate";

export const metadata: Metadata = {
  title: translate("seo.pages.contactUs"),
  description: translate("seo.descriptions.contactUs"),
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
