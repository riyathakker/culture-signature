"use client";

import { useState } from "react";
import Image from "next/image";
import { optimizeImage } from "@/lib/imageUrl";

interface ProductImageProps {
  src?: string | null;
  alt: string;
  width: number;
  sizes: string;
  className?: string;
}

/** Fills its parent; shows a plain tile when the photo is missing or fails to load. */
export function ProductImage({ src, alt, width, sizes, className }: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) return <div className="h-full w-full bg-muted" />;

  return (
    <Image
      src={optimizeImage(src, width)}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}
