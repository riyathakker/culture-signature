"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";
import { cn } from "@/lib/utils";

const DIGITS = Array.from({ length: 20 }, (_, i) => i % 10);

/** Rolls each digit of `value` into place when it scrolls into view; other characters stay still. */
export function RollingNumber({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });

  return (
    <span ref={ref} className={cn("inline-flex leading-[1.3] lining-nums", className)}>
      <span className="sr-only">{value}</span>
      {[...value].map((char, i) =>
        /\d/.test(char) ? (
          <span key={i} aria-hidden className="relative inline-block h-[1.3em] overflow-hidden">
            {/* Reserves the final digit's own width, so spacing stays natural. */}
            <span className="invisible">{char}</span>
            <span
              className="absolute inset-x-0 top-0 flex flex-col items-center transition-transform duration-[1800ms] ease-out"
              style={{
                transform: `translateY(-${inView ? (10 + Number(char)) * 1.3 : 0}em)`,
                transitionDelay: `${i * 120}ms`,
              }}
            >
              {DIGITS.map((digit, row) => <span key={row} className="h-[1.3em]">{digit}</span>)}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden className="whitespace-pre">{char}</span>
        )
      )}
    </span>
  );
}
