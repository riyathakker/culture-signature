"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/layout/Container";
import { useTranslation } from "@/context/TranslationContext";
import { ROUTES } from "@/constants/routes";
import type { FaqItem } from "@/locales/en";

export function FAQ() {
  const { t } = useTranslation();
  const faqs = t("home.faq.questions") as FaqItem[];

  return (
    <section className="section-tint">
      <Container>
        <div className="section-card bg-background">
          <div className="grid md:grid-cols-[1fr_1.6fr] gap-8 md:gap-12 items-start">
            <div className="space-y-2 flex flex-col items-center text-center md:items-start md:text-left md:sticky md:top-24">
              <span className="text-luxury text-xs!">{t("home.faq.subtitle")}</span>
              <h2 className="font-heading tracking-tight text-foreground text-2xl md:text-3xl">
                {t("home.faq.title")}
              </h2>
              <Link href={ROUTES.CONTACT_US} className={cn(buttonVariants(), "h-auto px-6 py-3 text-xs font-bold uppercase tracking-[0.2em]")}>
                {t("contact.breadcrumb")}
              </Link>
            </div>

            <Accordion className="w-full gap-3">
              {Array.isArray(faqs) && faqs.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="rounded-xl bg-section-tint px-5 transition-colors"
                  render={
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ duration: 0.4, delay: index * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
                    />
                  }
                >
                  <AccordionTrigger className="items-center gap-4 font-heading text-base md:text-lg py-4 hover:no-underline hover:text-primary transition-colors text-left cursor-pointer [&_[data-slot=accordion-trigger-icon]]:hidden">
                    {faq.question}
                    <span className="ml-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform duration-300 group-aria-expanded/accordion-trigger:rotate-45">
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="font-serif italic text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </Container>
    </section>
  );
}
