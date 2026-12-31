"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { HomePageContainer } from "@/components/common/HomePageContainer";
import { PageTitle } from "@/components/common/PageTitle";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { WHATSAPP_URL } from "@/constants/constants";
import { ROUTES } from "@/constants/routes";
import { useTranslation } from "@/context/TranslationContext";
import { cn } from "@/lib/utils";
import type { FaqItem } from "@/locales/en";

const LINK_CLASS = "font-medium text-primary underline underline-offset-4";

export default function FAQPage() {
  const { t } = useTranslation();
  const [showAll, setShowAll] = useState(false);
  const faqs = [
    ...(t("home.faq.questions") as unknown as FaqItem[]),
    ...(t("home.faq.moreQuestions") as unknown as FaqItem[]),
  ];
  const half = Math.ceil(faqs.length / 2);
  const columns = [faqs.slice(0, half), faqs.slice(half)];

  return (
    <HomePageContainer label={[{ label: t("home.faq.breadcrumb") }]}>
      <PageTitle>{t("home.faq.pageTitle")}</PageTitle>
      <p className="text-base lg:text-lg leading-relaxed text-muted-foreground">{t("home.faq.pageIntro")}</p>

      <Accordion className="mt-6 grid items-start gap-3 lg:grid-cols-2 lg:gap-x-6">
        {columns.map((column, index) => (
          <div key={column[0].question} className={cn("flex flex-col gap-3", index > 0 && !showAll && "max-lg:hidden")}>
            {column.map((faq) => (
              <AccordionItem
                key={faq.question}
                value={faq.question}
                className="rounded-2xl border !border-primary/10 bg-card px-5 transition-colors hover:!border-primary/30 md:px-6"
              >
                <AccordionTrigger className="cursor-pointer items-center gap-4 py-4 font-heading text-lg hover:text-primary hover:no-underline aria-expanded:text-primary md:text-xl [&_[data-slot=accordion-trigger-icon]]:hidden">
                  {faq.question}
                  <Plus className="h-5 w-5 shrink-0 text-primary transition-transform duration-300 group-aria-expanded/accordion-trigger:rotate-45" strokeWidth={1.5} />
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-base leading-relaxed text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </div>
        ))}
      </Accordion>

      {!showAll && (
        <Button variant="outline" onClick={() => setShowAll(true)} className="mt-4 h-11 w-full text-base lg:hidden">
          {t("home.faq.viewAll")}
        </Button>
      )}

      <p className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-base text-muted-foreground">
        <span className="max-sm:w-full">{t("home.faq.moreHelp")}</span>
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>{t("contact.whatsapp")}</a>
        <Link href={ROUTES.CONTACT_US} className={LINK_CLASS}>{t("contact.breadcrumb")}</Link>
      </p>
    </HomePageContainer>
  );
}
