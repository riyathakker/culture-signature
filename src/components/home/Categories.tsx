"use client";

import Link from "next/link";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useCategoryStore } from "@/store/categoryStore";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/TranslationContext";
import { CategoriesSkeleton } from "@/components/home/HomeSkeletons";
import { optimizeImage } from "@/lib/imageUrl";
import { ROUTES } from "@/constants/routes";
import type { Category } from "@/types";
import { SectionTitle } from "../common/SectionTitle";

function CategoryList({ categories }: { categories: Category[] }) {
  return (
    <div className="w-full flex-1 min-w-0 overflow-x-auto overflow-y-hidden no-scrollbar">
      <div className="flex w-max mx-auto md:mx-0 divide-x divide-border/40">
        {categories.map((cat, i) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: (i % 6) * 0.06, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="shrink-0"
          >
            <Link
              href={`/categories/${cat.id}`}
              className="group flex flex-col items-center gap-2 px-2 md:px-8"
            >
              <div className="relative w-20 h-20 shrink-0 rounded-full overflow-hidden">
                {cat.image ? (
                  <img
                    src={optimizeImage(cat.image, 200)}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-secondary/40 flex items-center justify-center">
                    <span className="text-2xl font-heading uppercase text-foreground/30">
                      {cat.name ? cat.name[0] : "?"}
                    </span>
                  </div>
                )}
              </div>
              <h3 className="font-heading text-sm whitespace-nowrap text-foreground group-hover:text-primary transition-colors">
                {cat.name}
              </h3>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function Categories({ initialCategories }: { initialCategories?: Category[] }) {
  const { t } = useTranslation();
  const { categories: storeCategories, isLoading: storeLoading, fetchCategories } = useCategoryStore();
  // Server-provided categories render immediately; the store is only a fallback.
  const categories = initialCategories ?? storeCategories;
  const isLoading = !initialCategories && storeLoading;

  useEffect(() => {
    if (!initialCategories) fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCategories]);

  const visibleCategories = categories.filter((cat) => (cat._count?.products ?? 0) > 0);

  if (isLoading && visibleCategories.length === 0) {
    return <CategoriesSkeleton />;
  }

  if (!isLoading && visibleCategories.length === 0) {
    return null;
  }

  return (
    <section className="section-tint pwa-section pt-4 md:pt-6">
      <Container>
        <div className="section-card bg-background overflow-hidden">
          <div className="flex flex-col items-center md:flex-row md:items-center gap-4 lg:gap-8">
            <div className="shrink-0 md:w-50 lg:w-60 space-y-3">
              <SectionTitle
                title={t("home.categories.heading")}
                subtitle={t("home.categories.title")}
                align="left"
                showUnderline={false}
                className="items-center text-center md:items-start md:text-left"
              />
              <Link href={ROUTES.CATEGORIES} className="hidden md:inline-block">
                <Button variant="luxuryOutline" className=" px-5 py-2.5 text-xs uppercase tracking-[0.15em]">
                  {t("home.categories.shopAll")}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>

            <CategoryList categories={visibleCategories} />

            <Link href={ROUTES.CATEGORIES} className="mt-3 md:hidden md:mt-0">
              <Button variant="luxuryOutline" className="px-5 py-2.5 text-xs uppercase tracking-[0.15em]">
                {t("home.categories.shopAll")}
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
