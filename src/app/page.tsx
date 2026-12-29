import { Categories } from "@/components/home/Categories";
import { FAQ } from "@/components/home/FAQ";
import { CelebSpotting } from "@/components/home/CelebSpotting";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { TrustStrip } from "@/components/home/TrustStrip";
import { PWAHomeHeader } from "@/components/pwa/PWAHomeHeader";
import { NewArrivals } from "@/components/home/NewArrivals";
import { getHomeSections, getActiveCategories } from "@/lib/catalog";
import type { Product, Category } from "@/types";
import { SITE_URL } from "@/constants/constants";
import { translate } from "@/lib/translate";

const BRAND_LOGO_URL = `${SITE_URL}/logo-brand.png`;

// Tells Google which image to show beside the home page in search results.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: translate("common.brandName"), url: SITE_URL, logo: BRAND_LOGO_URL },
    {
      "@type": "WebPage",
      "@id": SITE_URL,
      url: SITE_URL,
      name: translate("seo.home.title"),
      about: { "@id": `${SITE_URL}/#organization` },
      primaryImageOfPage: { "@type": "ImageObject", url: BRAND_LOGO_URL, width: 1200, height: 1200 },
    },
  ],
};

// Fetched on the server (and cached) so the sections arrive with the page instead
// of loading after hydration. If the database is unreachable the sections fall
// back to their own client-side fetch rather than breaking the page.
async function getHomeData() {
  try {
    const [sections, categories] = await Promise.all([getHomeSections(), getActiveCategories()]);
    return {
      newArrivals: sections.newArrivals as unknown as Product[],
      featured: sections.featured as unknown as Product[],
      categories: categories as unknown as Category[],
    };
  } catch (error) {
    console.error("[HOME_DATA]", error);
    return null;
  }
}
export default async function HomePage() {
  const data = await getHomeData();

  return (
    <div className="bg-background min-h-screen pwa-page-home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PWAHomeHeader />
      <main>
        <HeroSection />
        <TrustStrip />
        <Categories initialCategories={data?.categories} />
        <div className="bg-section-tint">
          <NewArrivals initialProducts={data?.newArrivals} />
        </div>
        <CelebSpotting />
        <FeaturedProducts initialProducts={data?.featured} />
        {/* <OurStory /> */}
        <FAQ />
      </main>
    </div>
  );
}
