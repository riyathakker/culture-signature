"use client";

import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { PageTitle } from "@/components/common/PageTitle";
import { Container } from "@/components/layout/Container";
import { useTranslation } from "@/context/TranslationContext";

export interface PolicySectionContent {
  title: string;
  items: string[];
}

interface PolicyPageProps {
  title: string;
  breadcrumb?: string;
  summary: string;
  note?: string;
  children: React.ReactNode;
}

export function PolicyPage({ title, breadcrumb = title, summary, note, children }: PolicyPageProps) {
  const { t } = useTranslation();
  return (
    <div className="bg-background pb-10 md:pb-16">
      <Container className="pt-4 mb-4 md:mb-2">
        <Breadcrumbs items={[{ label: t("footer.sections.legal.title") }, { label: breadcrumb }]} />
        <PageTitle className="mt-3 mb-0">{title}</PageTitle>
      </Container>

      <Container className="space-y-8 md:space-y-5">
        <div className="space-y-2">
          <p className="text-base md:text-lg leading-relaxed text-muted-foreground">{summary}</p>
          {note && <p className="text-sm text-muted-foreground">{note}</p>}
        </div>
        <div className="grid gap-8 md:grid-cols-2 md:gap-12">{children}</div>
      </Container>
    </div>
  );
}

export function PolicySection({ title, items }: PolicySectionContent) {
  return (
    <section>
      <h2 className="text-2xl font-heading mb-4 text-primary">{title}</h2>
      <ol className="space-y-4 text-base leading-relaxed text-muted-foreground">
        {items.map((item, idx) => (
          <li key={item} className="flex gap-3">
            <span className="w-4 shrink-0 text-primary font-bold">{idx + 1}.</span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
