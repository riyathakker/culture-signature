"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { HomePageContainer } from "@/components/common/HomePageContainer";
import { PageTitle } from "@/components/common/PageTitle";
import { ImageLightbox } from "@/components/common/ImageLightbox";
import { RollingNumber } from "@/components/common/RollingNumber";
import { SectionHeader } from "@/components/common/SectionHeader";
import { SectionTitle } from "@/components/common/SectionTitle";
import { CELEB_IMAGES } from "@/constants/constants";
import { useTranslation } from "@/context/TranslationContext";
import { cn } from "@/lib/utils";
import { shuffle } from "@/utils/helper";
import type { AboutFact } from "@/locales/en";

const CELEB_SLOTS = [
  "-rotate-3 translate-y-3",
  "rotate-2 -translate-y-2 scale-105",
  "-rotate-2 translate-y-5",
  "rotate-3 -translate-y-1",
  "-rotate-1 translate-y-4 scale-105",
  "rotate-2 -translate-y-3",
];

export default function AboutPage() {
  const { t } = useTranslation();
  const story = t("about.visionary.story") as unknown as string[];
  const facts = t("about.facts") as unknown as AboutFact[];
  const [celebs, setCelebs] = useState(() => CELEB_IMAGES.slice(0, CELEB_SLOTS.length));

  // Shuffled after mount so the server and client markup match.
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setCelebs(shuffle(CELEB_IMAGES).slice(0, CELEB_SLOTS.length));
    });
    return () => { cancelled = true; };
  }, []);

  return (
    <HomePageContainer label={[{ label: t("about.breadcrumb") }]}>
      <section className="grid items-center gap-8 mb-12 md:grid-cols-[1fr_minmax(0,380px)] md:gap-12 md:mb-16 lg:gap-24">
        <div>
          <SectionHeader className="mb-1 md:mb-2">{t("about.visionary.header")}</SectionHeader>
          <PageTitle className="mb-4">{t("about.visionary.name")}</PageTitle>
          <div className="space-y-4 text-base leading-relaxed text-muted-foreground lg:text-lg">
            {story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 xl:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label} className="flex flex-col-reverse justify-end">
                <dt className="text-sm text-muted-foreground">{fact.label}</dt>
                <dd className="font-heading text-3xl text-primary"><RollingNumber value={fact.value} /></dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[380px] overflow-hidden rounded-2xl">
          <Image src="/Founder.jpeg" alt={t("about.visionary.name")} fill priority sizes="380px" className="object-cover" />
        </div>
      </section>

      <section>
        <SectionTitle title={t("home.celebSpotting.title")} subtitle={t("home.celebSpotting.subtitle")} />
        <div className="grid grid-cols-3 gap-x-3 gap-y-8 py-6 sm:gap-x-6 lg:grid-cols-6 lg:gap-x-5 lg:py-8">
          {celebs.map(({ src, name }, i) => (
            <ImageLightbox
              key={src}
              src={src}
              alt={name}
              className={cn(
                "aspect-[3/4] overflow-hidden rounded-xl shadow-lg transition-transform duration-500 hover:rotate-0 md:rounded-2xl",
                CELEB_SLOTS[i]
              )}
            >
              <Image src={src} alt={name} fill sizes="(max-width: 1024px) 33vw, 17vw" className="object-cover object-top" />
              <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-10 font-heading text-base leading-tight text-white opacity-0 transition-opacity group-hover:opacity-100">
                {name}
              </p>
            </ImageLightbox>
          ))}
        </div>
      </section>
    </HomePageContainer>
  );
}
