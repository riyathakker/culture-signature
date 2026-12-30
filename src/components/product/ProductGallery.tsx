"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ImageLightbox } from "@/components/common/ImageLightbox";
import { NoImage } from "@/components/common/NoImage";
import { Skeleton } from "@/components/ui/skeleton";
import { optimizeImage } from "@/lib/imageUrl";

interface ProductGalleryProps {
  images: string[];
}

export function ProductGallery({ images }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  // Tracks which images have finished loading so we can show a skeleton in
  // their place instead of letting the box collapse/flash while they fetch.
  const [loadedIndices, setLoadedIndices] = useState<Set<number>>(new Set());

  // Mobile: the main image is a horizontal scroll-snap strip; scrolling it drives `activeIndex`.
  const scrollerRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || !el.clientWidth) return;
    const index = Math.round(el.scrollLeft / el.clientWidth);
    setActiveIndex((prev) => (prev === index ? prev : index));
  };

  const goTo = (index: number) => {
    setActiveIndex(index);
    const el = scrollerRef.current;
    if (el && el.offsetParent !== null) el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  };

  // Keep the active thumbnail visible in its strip as the user swipes.
  useEffect(() => {
    thumbRefs.current[activeIndex]?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [activeIndex]);

  const markLoaded = (index: number) =>
    setLoadedIndices((prev) => (prev.has(index) ? prev : new Set(prev).add(index)));

  // Fixed footprint regardless of content, so the gallery never collapses
  // while an image is still loading.
  if (images.length === 0) {
    return (
      <div className="w-full md:w-[500px] shrink-0 relative aspect-square rounded-sm overflow-hidden">
        <NoImage />
      </div>
    );
  }

  return (
    <div className="flex flex-col-reverse md:flex-row gap-4 w-full md:w-fit shrink-0">
      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-x-visible md:overflow-y-auto md:max-h-[450px] no-scrollbar">
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              ref={(el) => { thumbRefs.current[i] = el; }}
              aria-label={`${i + 1}`}
              className={cn(
                "relative w-16 h-16 shrink-0 rounded-sm overflow-hidden border-2 bg-secondary/30 transition-all",
                i === activeIndex ? "border-primary opacity-100" : "border-transparent opacity-60 hover:opacity-100"
              )}
            >
              {!loadedIndices.has(i) && <Skeleton className="absolute inset-0 rounded-none" />}
              <img
                src={optimizeImage(img, 160)}
                alt=""
                loading="lazy"
                // A cached image can finish loading before this handler is
                // attached, in which case `onLoad` never fires - catch that
                // on mount via `complete` so the skeleton doesn't get stuck.
                ref={(el) => { if (el?.complete) markLoaded(i); }}
                onLoad={() => markLoaded(i)}
                onError={() => markLoaded(i)}
                className={cn(
                  "w-full h-full object-cover transition-opacity duration-300",
                  loadedIndices.has(i) ? "opacity-100" : "opacity-0"
                )}
              />
            </button>
          ))}
        </div>
      )}

      {/* Main image - mobile: swipe through all photos */}
      <div className="md:hidden relative w-full">
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className="flex aspect-square w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-sm bg-secondary/30 no-scrollbar"
        >
          {images.map((img, i) => (
            <div key={i} className="relative h-full w-full shrink-0 snap-center snap-always">
              {!loadedIndices.has(i) && <Skeleton className="absolute inset-0 rounded-none" />}
              <ImageLightbox fullscreen src={img} alt="" images={images} initialIndex={i} width={1000} className="h-full w-full">
                <img
                  src={optimizeImage(img, 1000)}
                  alt=""
                  loading={i === 0 ? "eager" : "lazy"}
                  ref={(el) => { if (el?.complete) markLoaded(i); }}
                  onLoad={() => markLoaded(i)}
                  onError={() => markLoaded(i)}
                  className="h-full w-full object-cover"
                />
              </ImageLightbox>
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {images.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 rounded-full bg-white/90 shadow transition-all",
                  i === activeIndex ? "w-5" : "w-1.5 opacity-60"
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* Main image - desktop */}
      <div className="hidden md:block relative aspect-square w-full md:w-[500px] shrink-0 bg-secondary/30 rounded-sm overflow-hidden group">
        {!loadedIndices.has(activeIndex) && <Skeleton className="absolute inset-0 rounded-none" />}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <ImageLightbox fullscreen
              src={images[activeIndex]}
              alt=""
              images={images}
              initialIndex={activeIndex}
              width={1000}
              className="w-full h-full"
            >
              <img
                src={optimizeImage(images[activeIndex], 1000)}
                alt=""
                ref={(el) => { if (el?.complete) markLoaded(activeIndex); }}
                onLoad={() => markLoaded(activeIndex)}
                onError={() => markLoaded(activeIndex)}
                className="w-full h-full object-cover"
              />
            </ImageLightbox>
          </motion.div>
        </AnimatePresence>
        {
          images.length > 1 &&
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-4 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <button
              onClick={() => setActiveIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1))}
              className="pointer-events-auto p-2 bg-background/80 backdrop-blur-sm rounded-full hover:bg-primary hover:text-primary-foreground transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setActiveIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0))}
              className="pointer-events-auto p-2 bg-background/80 backdrop-blur-sm rounded-full hover:bg-primary hover:text-primary-foreground transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        }

      </div>
    </div>
  );
}
