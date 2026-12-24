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
