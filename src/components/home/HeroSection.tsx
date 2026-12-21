"use client";
import { shuffle } from "@/utils/helper";

import { HERO_FLOAT_COUNT, HERO_IMAGE_POOL, HERO_SLOTS } from "@/constants/constants";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/TranslationContext";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

export function HeroSection() {
  const { t } = useTranslation();
  const [images, setImages] = useState(() => HERO_IMAGE_POOL.slice(0, HERO_FLOAT_COUNT));

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setImages(shuffle(HERO_IMAGE_POOL).slice(0, HERO_FLOAT_COUNT));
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
          const slot = HERO_SLOTS[i];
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
