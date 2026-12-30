"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";

import { useTranslation } from "@/context/TranslationContext";
export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  const { t } = useTranslation();
  return (
    <nav className={cn("py-2 md:py-4 pwa-hide", className)} aria-label={t("common.breadcrumb")}>
      <Container className="px-0! flex items-center space-x-2 text-xs uppercase tracking-widest text-muted-foreground">
        <Link
          href={ROUTES.HOME}
          className="flex shrink-0 items-center hover:text-primary transition-colors"
        >
          <Home className="w-3 h-3 mr-1" />
          <span>{t("nav.links.home")}</span>
        </Link>
        {items.map((item, index) => (
          <div key={index} className={cn("flex items-center space-x-2", index === items.length - 1 ? "min-w-0" : "shrink-0")}>
            <ChevronRight className="w-3 h-3 opacity-40 shrink-0" />
            {item.href ? (
              <Link
                href={item.href}
                title={item.label}
                className="hover:text-primary transition-colors truncate max-w-[120px] sm:max-w-[220px]"
              >
                {item.label}
              </Link>
            ) : (
              <span
                title={item.label}
                className={cn("text-foreground font-medium truncate", index < items.length - 1 && "max-w-[120px] sm:max-w-[220px]")}
              >
                {item.label}
              </span>
            )}
          </div>
        ))}
      </Container>
    </nav>
  );
}
