"use client";

import { CELEB_IMAGES, type CelebImage } from "@/constants/constants";
import { useRef, useEffect, useCallback, useState } from "react";
import Image from "next/image";
import { SectionTitle } from "@/components/common/SectionTitle";
import { useTranslation } from "@/context/TranslationContext";

// Manual drag + JS auto-scroll - used on every screen size, not just PWA.

function Scroller({ images, onSelect }: { images: CelebImage[]; onSelect: (c: CelebImage) => void }) {
  const { t } = useTranslation();
  const trackImages = [...images, ...images, ...images]; // triple for seamless loop
  const scrollRef = useRef<HTMLDivElement>(null);
  const autoRef = useRef<number | null>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);

  // Auto-scroll
  const startAuto = useCallback(() => {
    autoRef.current = window.setInterval(() => {
      if (!scrollRef.current || isDragging.current) return;
      const el = scrollRef.current;
      el.scrollLeft += 1;
      // seamless: when we reach 2/3, jump back to 1/3 mark
      const third = el.scrollWidth / 3;
      if (el.scrollLeft >= third * 2) el.scrollLeft -= third;
    }, 16);
  }, []);

  const stopAuto = useCallback(() => {
    if (autoRef.current) clearInterval(autoRef.current);
  }, []);

  useEffect(() => {
    // start offset at 1/3 so we have room to scroll left
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth / 3;
    }
    startAuto();
    return stopAuto;
  }, [startAuto, stopAuto]);

  // Touch events
  const onTouchStart = (e: React.TouchEvent) => {
    isDragging.current = true;
    startX.current = e.touches[0].pageX;
    scrollLeft.current = scrollRef.current!.scrollLeft;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!isDragging.current) return;
    const dx = e.touches[0].pageX - startX.current;
    scrollRef.current!.scrollLeft = scrollLeft.current - dx;
  };
  const onTouchEnd = () => { isDragging.current = false; };

  // Mouse drag (for dev preview)
  const onMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    startX.current = e.pageX;
    scrollLeft.current = scrollRef.current!.scrollLeft;
    scrollRef.current!.style.cursor = "grabbing";
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const dx = e.pageX - startX.current;
    scrollRef.current!.scrollLeft = scrollLeft.current - dx;
  };
  const onMouseUp = () => {
    isDragging.current = false;
    if (scrollRef.current) scrollRef.current.style.cursor = "grab";
  };

  return (
    <div
      ref={scrollRef}
      className="flex overflow-x-auto gap-4 px-4 no-scrollbar cursor-grab select-none"
      style={{ WebkitOverflowScrolling: "touch", scrollBehavior: "auto" }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
    >
      {trackImages.map((celeb, idx) => (
        <div
          key={idx}
          onClick={() => !isDragging.current && onSelect(celeb)}
          className="pwa-celeb-card group relative w-40 h-[240px] sm:w-56 sm:h-[280px] md:w-64 md:h-[320px] flex-shrink-0 rounded-2xl overflow-hidden"
        >
          <Image
            src={celeb.src}
            alt={celeb.name || t("home.celebSpotting.subtitle")}
            fill
            sizes="(max-width: 640px) 160px, (max-width: 768px) 224px, 256px"
            className="object-cover"
            draggable={false}
          />
          {celeb.name && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-10 text-white opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
              <p className="font-heading text-base leading-tight">{celeb.name}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}


export function CelebSpotting() {
  const { t } = useTranslation();
  const [selectedImage, setSelectedImage] = useState<CelebImage | null>(null);
  const images = CELEB_IMAGES;

  return (
    <>
      <section className="relative bg-background pwa-section overflow-hidden py-6 md:py-8">
        <SectionTitle
          title={t("home.celebSpotting.title")}
          subtitle={t("home.celebSpotting.subtitle")}
          align="center"
        />

        <Scroller images={images} onSelect={setSelectedImage} />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 sm:h-14 bg-gradient-to-b from-transparent to-section-tint"
        />
      </section>

      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="flex max-h-full flex-col items-center gap-3">
            <img
              src={selectedImage.src}
              alt={selectedImage.name || t("home.celebSpotting.subtitle")}
              className="min-h-0 max-w-full flex-1 object-contain rounded-md animate-in fade-in zoom-in-95 duration-300"
            />
            {selectedImage.name && (
              <div className="text-center text-white">
                <p className="font-heading text-lg">{selectedImage.name}</p>
                {selectedImage.instagram && (
                  <a
                    href={selectedImage.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-sm underline underline-offset-4 opacity-80 hover:opacity-100"
                  >
                    {t("home.celebSpotting.viewOnInstagram")}
                  </a>
                )}
              </div>
            )}
          </div>
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-5 right-5 text-white text-4xl leading-none"
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}
