"use client";

import { Categories } from "@/components/home/Categories";
import { FAQ } from "@/components/home/FAQ";
import { CelebSpotting } from "@/components/home/CelebSpotting";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { TrustStrip } from "@/components/home/TrustStrip";
import { PWAHomeHeader } from "@/components/pwa/PWAHomeHeader";
import { NewArrivals } from "@/components/home/NewArrivals";

export default function HomePage() {
  return (
    <div className="bg-background min-h-screen pwa-page-home">
      <PWAHomeHeader />
      <HeroSection />
      <Categories />
      <div className="bg-section-tint">
        <NewArrivals />
      </div>
      <FeaturedProducts />

      <CelebSpotting />
      <TrustStrip />

      {/* <ExhibitionsSection /> */}
      <FAQ />
    </div>
  );
}
