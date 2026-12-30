"use client";

import { LUXURY_EASE } from "@/constants/constants";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

const STAGGER_CAP = 6;

interface RevealItemProps extends HTMLMotionProps<"div"> {
  /** Position in the grid/list - drives the staggered delay. */
  index?: number;
}

/**
 * Grid/list item reveal. Pass the map index and items fade-up in sequence.
 * The stagger wraps at STAGGER_CAP so the last card never lags noticeably.
 */
export function RevealItem({
  index = 0,
  className,
  children,
  ...props
}: RevealItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: 0.3,
        delay: (index % STAGGER_CAP) * 0.03,
        ease: LUXURY_EASE,
      }}
      className={cn("h-full", className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}
