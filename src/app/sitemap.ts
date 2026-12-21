import { SITEMAP_STATIC_ROUTES, SITE_URL } from "@/constants/constants";
import type { MetadataRoute } from "next";
import prisma from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: { isDeleted: false },
      select: { id: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.category.findMany({
      where: { isDeleted: false, status: "ACTIVE" },
      select: { id: true },
    }),
  ]);

  const staticEntries: MetadataRoute.Sitemap = SITEMAP_STATIC_ROUTES.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    priority: r.priority,
    changeFrequency: r.changeFrequency,
  }));

  const productEntries: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${SITE_URL}/product/${p.id}`,
    lastModified: p.updatedAt,
    priority: 0.7,
    changeFrequency: "weekly",
  }));

  const categoryEntries: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${SITE_URL}/categories/${c.id}`,
    priority: 0.6,
    changeFrequency: "weekly",
  }));

  return [...staticEntries, ...categoryEntries, ...productEntries];
}
