import type { Metadata } from "next";
import { translate } from "@/lib/translate";

export const metadata: Metadata = { title: translate("seo.pages.settings") };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
