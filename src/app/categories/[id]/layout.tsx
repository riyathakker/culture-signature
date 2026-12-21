import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { translate } from "@/lib/translate";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const category = await prisma.category.findFirst({ where: { id, isDeleted: false }, select: { name: true } });
  return { title: category?.name ?? translate("seo.pages.categories") };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
