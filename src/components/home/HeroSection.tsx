"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/TranslationContext";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

const HERO_IMAGE_POOL = [
  "/hero/hero_image1.png",
  "/hero/hero_image2.png",
  "/hero/hero_image3.png",
  "/hero/hero_image5.png",
  "/hero/hero_image6.png",
  "/hero/hero_image7.png",
  "/hero/hero_image8.png",
  "/hero/hero_image9.png",
  "/hero/hero_image10.png",
  "/hero/hero_image11.png",
  "/hero/hero_image12.png",
];

const FLOAT_COUNT = 4;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const SLOTS = [
  { position: "top-2 left-0 sm:left-4 lg:left-16 xl:left-24 2xl:left-40", size: "w-28 h-36 sm:w-44 sm:h-60 lg:w-52 lg:h-72 xl:w-60 xl:h-80 2xl:w-72 2xl:h-96", rotate: "-rotate-6", sequence: 0 },
  { position: "top-0 right-0 sm:right-4 lg:right-16 xl:right-24 2xl:right-40", size: "w-28 h-36 sm:w-44 sm:h-60 lg:w-52 lg:h-72 xl:w-60 xl:h-80 2xl:w-72 2xl:h-96", rotate: "rotate-6", sequence: 1 },
  { position: "bottom-0 left-4 sm:left-12 lg:left-28 xl:left-40 2xl:left-60", size: "w-32 h-44 sm:w-40 sm:h-56 lg:w-48 lg:h-64 xl:w-56 xl:h-72 2xl:w-64 2xl:h-80", rotate: "rotate-3", translate: "translate-y-1/3", sequence: 3 },
  { position: "bottom-2 right-2 sm:right-16 lg:right-32 xl:right-44 2xl:right-64", size: "w-32 h-44 sm:w-36 sm:h-48 lg:w-44 lg:h-60 xl:w-52 xl:h-72 2xl:w-60 2xl:h-80", rotate: "-rotate-3", sequence: 2 },
];

export function HeroSection() {
  const { t } = useTranslation();
  const [images, setImages] = useState(() => HERO_IMAGE_POOL.slice(0, FLOAT_COUNT));

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setImages(shuffle(HERO_IMAGE_POOL).slice(0, FLOAT_COUNT));
    });
    return () => { cancelled = true; };
  }, []);

  return (
    <section className="relative pwa-hide bg-accent">
      {/* Melts the hero's background into the section below instead of a hard cut. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-20 sm:h-28 bg-gradient-to-b from-transparent to-section-tint"
      />
      <div className="relative flex h-[calc(100vh-100px)] items-center justify-center md:h-[calc(100vh-115px)]">
        {images.map((src, i) => {
          const slot = SLOTS[i];
          return (
            <motion.div
              key={src}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 + slot.sequence * 0.15, ease: "easeOut" }}
              className={cn(
                "absolute z-10 overflow-hidden rounded-2xl bg-gradient-to-b from-white/0 to-white shadow-xl ring-1 ring-white/60",
                slot.position,
                slot.size,
                slot.rotate,
                slot.translate
              )}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="(min-width:1536px) 288px, (min-width:1280px) 240px, 180px"
                className="object-cover"
              />
            </motion.div>
          );
        })}

        <div className="relative z-20 flex w-full flex-col items-center text-center">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-luxury mb-2 block"
          >
            {t("home.hero.established")}
          </motion.span>

          <div
            aria-hidden
            className="pointer-events-none select-none whitespace-nowrap font-sans text-[clamp(2.75rem,11vw,7rem)] leading-[0.85] font-bold tracking-tight text-primary/10 uppercase"
          >
            {t("home.hero.signatureLine1")}
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="relative z-10 -my-[0.3em] whitespace-nowrap px-6 font-heading text-[clamp(1.75rem,5vw,3.75rem)] leading-[0.95] tracking-tighter text-foreground"
          >
            <span className="italic">{t("home.hero.title2")}</span>
          </motion.h1>

          <div
            aria-hidden
            className="pointer-events-none select-none whitespace-nowrap font-sans text-[clamp(2.75rem,11vw,7rem)] leading-[0.85] font-bold tracking-tight text-primary/10 uppercase"
          >
            {t("home.hero.signatureLine2")}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="mt-2 flex flex-wrap items-center justify-center gap-6 px-6"
          >
            <Link href={ROUTES.COLLECTIONS}>
              <Button className="h-auto gap-2 px-8 py-4 text-xs font-bold tracking-[0.2em] uppercase shadow-lg shadow-primary/20">
                {t("home.hero.cta")}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link
              href={ROUTES.ABOUT_US}
              className="text-xs font-bold tracking-[0.2em] text-foreground uppercase underline decoration-primary/40 underline-offset-4 transition-colors hover:text-primary"
            >
              {t("home.hero.ctaSecondary")}
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
