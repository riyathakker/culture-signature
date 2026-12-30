"use client";

import { PolicyPage, PolicySection, type PolicySectionContent } from "@/components/common/PolicyPage";
import { useTranslation } from "@/context/TranslationContext";

export default function TermsPage() {
  const { t } = useTranslation();
  const sections = t("legal.terms.sections") as unknown as PolicySectionContent[];

  return (
    <PolicyPage title={t("legal.terms.title")} breadcrumb={t("legal.terms.breadcrumb")} summary={t("legal.terms.summary")}>
      {sections.map((section) => <PolicySection key={section.title} {...section} />)}
    </PolicyPage>
  );
}
