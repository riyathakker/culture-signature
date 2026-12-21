import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { translate } from "@/lib/translate";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const category = await prisma.category.findFirst({ where: { id, isDeleted: false }, select: { name: true } });
  if (!category) return { title: translate("seo.pages.categories"), description: translate("seo.descriptions.categories") };
  return { title: category.name, description: translate("seo.descriptions.category").replace("{name}", category.name) };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
