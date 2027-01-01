"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SectionHeader } from "@/components/common/SectionHeader";
import { ACCOUNT_HELP_LINKS, WHATSAPP_URL } from "@/constants/constants";
import { buttonVariants } from "@/components/ui/button";
import { useTranslation } from "@/context/TranslationContext";
import { cn } from "@/lib/utils";

export function AccountHelp() {
  const { t } = useTranslation();
  return (
    <section className="rounded-xl border border-border/60 p-6">
      <SectionHeader className="mb-0 md:mb-0">{t("account.overview.helpTitle")}</SectionHeader>
      <div className="mt-3 divide-y divide-border/60">
        {ACCOUNT_HELP_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="flex items-center justify-between py-3 text-sm transition-colors hover:text-primary">
            {t(link.labelKey)} <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        ))}
      </div>
      <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: "outline" }), "mt-3 h-10 w-full border-primary/40 text-primary")}>
        {t("account.overview.whatsapp")}
      </a>
    </section>
  );
}
