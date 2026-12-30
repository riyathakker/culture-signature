"use client";

import { PolicyPage, PolicySection, type PolicySectionContent } from "@/components/common/PolicyPage";
import { useTranslation } from "@/context/TranslationContext";

export default function PrivacyPage() {
  const { t } = useTranslation();
  const sections = t("legal.privacy.sections") as unknown as PolicySectionContent[];

  return (
    <PolicyPage title={t("legal.privacy.title")} summary={t("legal.privacy.summary")} note={t("legal.privacy.lastUpdated")}>
      {sections.map((section) => <PolicySection key={section.title} {...section} />)}
    </PolicyPage>
  );
}
