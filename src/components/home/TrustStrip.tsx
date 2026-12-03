"use client";

import { Truck, Gem, ShieldCheck, Headset } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { RevealItem } from "@/components/common/Reveal";
import { useTranslation } from "@/context/TranslationContext";

export function TrustStrip() {
  const { t } = useTranslation();

  const items = [
    { icon: Truck, title: t("home.trust.delivery.title"), desc: t("home.trust.delivery.desc") },
    { icon: Gem, title: t("home.trust.quality.title"), desc: t("home.trust.quality.desc") },
    { icon: ShieldCheck, title: t("home.trust.secure.title"), desc: t("home.trust.secure.desc") },
    { icon: Headset, title: t("home.trust.support.title"), desc: t("home.trust.support.desc") },
  ];

  return (
    <section className="pwa-hide section-tint py-0">
      <Container>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {items.map(({ icon: Icon, title, desc }, i) => (
            <RevealItem
              key={title}
              index={i}
              className="flex items-center gap-3 rounded-xl border border-border/50 bg-card px-4 py-4 shadow-sm"
            >
              <Icon className="w-6 h-6 text-primary shrink-0" strokeWidth={1.25} />
              <div className="text-left min-w-0">
                <p className="text-[11px] uppercase tracking-[0.15em] font-bold text-foreground">
                  {title}
                </p>
                <p className="text-[11px] text-muted-foreground leading-tight">
                  {desc}
                </p>
              </div>
            </RevealItem>
          ))}
        </div>
      </Container>
    </section>
  );
}
