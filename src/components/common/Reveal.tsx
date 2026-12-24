"use client";

import { LUXURY_EASE } from "@/constants/constants";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface RevealItemProps extends HTMLMotionProps<"div"> {
  /** Position in the grid/list - drives the staggered delay. */
  index?: number;
  /** Per-item stagger step in seconds. */
  step?: number;
  /** Cap the stagger so long grids don't delay forever. */
  staggerCap?: number;
  y?: number;
}

/**
 * Grid/list item reveal. Pass the map index and items fade-up in sequence.
 * The stagger wraps at `staggerCap` so the last card never lags noticeably.
 */
export function RevealItem({
  index = 0,
  step = 0.06,
  staggerCap = 6,
  y = 18,
  className,
  children,
  ...props
}: RevealItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: 0.5,
        delay: (index % staggerCap) * step,
        ease: LUXURY_EASE,
      }}
      className={cn("h-full", className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}
