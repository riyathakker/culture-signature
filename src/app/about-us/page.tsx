import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/common/ProductCard";
import { Container } from "@/components/layout/Container";
import { ABOUT_FEATURED_COUNT } from "@/constants/constants";
import { ROUTES } from "@/constants/routes";
import { getHomeSections } from "@/lib/catalog";
import { translate } from "@/lib/translate";
import type { Product } from "@/types";

const VALUES = ["handmade", "ethical", "indian"];

async function getFeatured() {
  try {
    const { featured } = await getHomeSections();
    return featured.slice(0, ABOUT_FEATURED_COUNT) as unknown as Product[];
  } catch (error) {
    console.error("[ABOUT_FEATURED]", error);
    return [];
  }
}

export default async function AboutPage() {
  const featured = await getFeatured();

  return (
    <div className="bg-background">
      <Container className="grid items-center gap-8 py-8 md:grid-cols-[3fr_2fr] md:gap-12 md:py-12">
        <div className="space-y-5 md:space-y-6">
          <h1 className="max-w-2xl font-heading text-4xl leading-tight text-primary lg:text-5xl xl:text-6xl">{translate("about.hero.title")}</h1>
          <p className="max-w-xl leading-relaxed text-foreground/80 lg:text-lg">{translate("about.hero.description")}</p>
          <Link
            href={ROUTES.COLLECTIONS}
            className="inline-block rounded-sm bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {translate("about.hero.cta")}
          </Link>
        </div>
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm md:aspect-auto md:h-[520px]">
          <Image src="/Founder.jpeg" alt={translate("about.hero.imageAlt")} fill priority sizes="(max-width: 768px) 100vw, 40vw" className="object-cover object-[50%_8%]" />
        </div>
      </Container>

      <section className="bg-section-tint py-14 md:py-20">
        <Container>
          <figure className="mx-auto max-w-3xl text-center">
            <blockquote className="font-heading text-2xl italic leading-snug text-primary md:text-3xl">
              &ldquo;{translate("about.quote.text")}&rdquo;
            </blockquote>
            <figcaption className="mt-5 text-sm text-foreground/80">{translate("about.quote.author")}</figcaption>
          </figure>
        </Container>
      </section>

      <Container className="space-y-12 py-12 md:space-y-16 md:py-16">
        <section>
          <h2 className="font-heading text-3xl text-primary">{translate("about.values.title")}</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {VALUES.map((key) => (
              <div key={key} className="space-y-2 border-t border-border pt-5">
                <h3 className="font-heading text-xl text-primary">{translate(`about.values.${key}.title`)}</h3>
                <p className="text-sm leading-relaxed text-foreground/80">{translate(`about.values.${key}.description`)}</p>
              </div>
            ))}
          </div>
        </section>

        {featured.length > 0 && (
          <section>
            <h2 className="font-heading text-3xl text-primary">{translate("about.featured.title")}</h2>
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} quickAdd />
              ))}
            </div>
          </section>
        )}
      </Container>
    </div>
  );
}
