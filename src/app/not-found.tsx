import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { getActiveCategories } from "@/lib/catalog";
import { ROUTES } from "@/constants/routes";
import { translate } from "@/lib/translate";

export const metadata: Metadata = {
  title: { absolute: translate("seo.notFound.title") },
  robots: { index: false, follow: true },
};

const POPULAR_COUNT = 6;

async function getPopularCategories() {
  try {
    const categories = await getActiveCategories();
    return categories
      .filter((c) => c._count.products > 0)
      .sort((a, b) => b._count.products - a._count.products)
      .slice(0, POPULAR_COUNT);
  } catch (error) {
    console.error("[NOT_FOUND_CATEGORIES]", error);
    return [];
  }
}

export default async function NotFound() {
  const popular = await getPopularCategories();

  return (
    <Container className="py-24 text-center space-y-8">
      <p className="text-spaced-bold text-muted-foreground">404</p>
      <h1 className="text-luxury text-3xl md:text-4xl">{translate("seo.notFound.heading")}</h1>
      <p className="muted-italic max-w-md mx-auto">{translate("seo.notFound.message")}</p>

      {popular.length > 0 && (
        <div className="space-y-4">
          <p className="text-spaced-bold text-muted-foreground">{translate("seo.notFound.popular")}</p>
          <div className="flex flex-wrap justify-center gap-3">
            {popular.map((c) => (
              <Link
                key={c.id}
                href={`/categories/${c.id}`}
                className="px-4 py-2 rounded-full border border-muted-foreground/20 text-sm hover:border-primary hover:text-primary transition-colors"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      <Link
        href={ROUTES.COLLECTIONS}
        className="inline-block text-primary hover:text-primary/70 transition-colors text-sm uppercase tracking-[0.2em] font-bold border-b border-primary/30 pb-1"
      >
        {translate("seo.notFound.browseAll")}
      </Link>
    </Container>
  );
}
