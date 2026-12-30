"use client";

import Link from "next/link";
import { PolicyPage, PolicySection } from "@/components/common/PolicyPage";
import { buttonVariants } from "@/components/ui/button";
import { WHATSAPP_BUSINESS_NUMBER } from "@/constants/constants";
import { ROUTES } from "@/constants/routes";
import { useTranslation } from "@/context/TranslationContext";
import { cn } from "@/lib/utils";

export default function ShippingPage() {
  const { t } = useTranslation();
  const items = t("legal.shipping.sections.domestic.items") as unknown as string[];
  const whatsappHref = `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(t("legal.shipping.sections.international.whatsappMessage"))}`;

  return (
    <PolicyPage title={t("legal.shipping.title")} summary={t("legal.shipping.summary")}>
      <PolicySection title={t("legal.shipping.sections.domestic.title")} items={items} />
      <section>
        <h2 className="text-2xl font-heading mb-4 text-primary">{t("legal.shipping.sections.international.title")}</h2>
        <p className="text-base leading-relaxed text-muted-foreground">{t("legal.shipping.sections.international.content")}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants(), "h-10 px-5")}>
            {t("legal.shipping.sections.international.whatsapp")}
          </a>
          <Link href={ROUTES.CONTACT_US} className={cn(buttonVariants({ variant: "outline" }), "h-10 px-5")}>
            {t("contact.breadcrumb")}
          </Link>
        </div>
      </section>
    </PolicyPage>
  );
}
