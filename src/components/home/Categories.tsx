"use client";

import Link from "next/link";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { useCategoryStore } from "@/store/categoryStore";
import { Container } from "@/components/layout/Container";
import { SectionTitle } from "@/components/common/SectionTitle";
import { useTranslation } from "@/context/TranslationContext";
import { CategoriesSkeleton } from "@/components/home/HomeSkeletons";
import { optimizeImage } from "@/lib/imageUrl";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

// Few enough categories to fit on screen without scrolling — stretch to fill the width.
const FEW_CATEGORIES_THRESHOLD = 5;

function CategoryCards({ categories }: { categories: Category[] }) {
  const { t } = useTranslation();
  const isFew = categories.length <= FEW_CATEGORIES_THRESHOLD;

  return (
    <div className="max-w-[100vw] overflow-hidden">
      <div
        className={cn(
          "flex gap-4",
          isFew ? "flex-wrap justify-center" : "overflow-x-auto no-scrollbar scroll-smooth"
        )}
      >
        {categories.map((cat, i) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: (i % 5) * 0.06, ease: [0.25, 0.46, 0.45, 0.94] }}
            className={isFew ? "flex-1 min-w-[140px]" : "flex-shrink-0"}
          >
            <Link
              href={`/categories/${cat.id}`}
              className={cn(
                "group flex flex-col items-center py-12 bg-secondary/60 hover:bg-primary transition-all duration-700 relative overflow-hidden",
                isFew ? "w-full" : "w-[42vw] max-w-[200px] min-w-[140px] md:w-[200px]"
              )}
            >
              {cat.image && (
                <img
                  src={optimizeImage(cat.image, 400)}
                  alt={cat.name}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-30 group-hover:scale-105 transition-all duration-700"
                />
              )}
              <div className="absolute inset-0 bg-luxury-gradient opacity-0 group-hover:opacity-20 transition-opacity" />
              <div className="w-10 h-10 mb-2 relative z-10 flex items-center justify-center">
                <span className="text-xl font-heading uppercase group-hover:text-white transition-colors">
                  {cat.name ? cat.name[0] : "?"}
                </span>
              </div>
              <h3 className="font-heading text-xl group-hover:text-primary-foreground transition-all duration-500 relative z-10 text-center">{cat.name}</h3>
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground group-hover:text-primary-foreground/70 transition-colors mt-2 relative z-10">
                {cat._count?.products || 0} {t("home.categories.pieces")}
              </p>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function Categories() {
  const { t } = useTranslation();
  const { categories, isLoading, fetchCategories } = useCategoryStore();

  useEffect(() => {
    fetchCategories();
  }, []);

  const visibleCategories = categories.filter((cat) => (cat._count?.products ?? 0) > 0);

  if (isLoading && visibleCategories.length === 0) {
    return <CategoriesSkeleton />;
  }

  if (!isLoading && visibleCategories.length === 0) {
    return null;
  }

  return (
    <section className="section-tint pwa-section">
      <Container>
        <div className='section-card bg-white'>
          <SectionTitle title={t("home.categories.title")} align="left" showUnderline={false}/>
          <CategoryCards categories={visibleCategories} />
        </div>
      </Container>
    </section>
  )
}