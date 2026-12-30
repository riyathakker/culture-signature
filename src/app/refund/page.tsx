"use client";

import { PolicyPage, PolicySection, type PolicySectionContent } from "@/components/common/PolicyPage";
import { useTranslation } from "@/context/TranslationContext";

export default function RefundPage() {
  const { t } = useTranslation();
  const sections = t("legal.refund.sections") as unknown as PolicySectionContent[];

  return (
    <PolicyPage title={t("legal.refund.title")} breadcrumb={t("legal.refund.breadcrumb")} summary={t("legal.refund.summary")}>
      {sections.map((section) => <PolicySection key={section.title} {...section} />)}
    </PolicyPage>
  );
}
