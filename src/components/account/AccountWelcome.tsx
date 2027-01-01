"use client";

import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { useTranslation } from "@/context/TranslationContext";

interface AccountWelcomeProps {
  name?: string | null;
  memberSince: string;
  orderCount: number;
  wishlistCount: number;
  addressCount: number;
}

export function AccountWelcome({ name, memberSince, orderCount, wishlistCount, addressCount }: AccountWelcomeProps) {
  const { t } = useTranslation();
  const firstName = name?.trim().split(/\s+/)[0];
  const stats = [
    { label: t("account.overview.orders"), count: orderCount, href: ROUTES.ACCOUNT.ORDERS },
    { label: t("nav.wishlist"), count: wishlistCount, href: ROUTES.WISHLIST },
    { label: t("account.overview.addresses"), count: addressCount, href: "#addresses" },
  ];

  return (
    <section className="flex items-center justify-between gap-8 rounded-xl bg-section-tint px-8 py-7">
      <div className="flex min-w-0 items-center gap-5">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-2xl uppercase text-primary-foreground">
          {firstName?.[0] ?? "?"}
        </div>
        <div className="min-w-0">
          <h2 className="truncate font-heading text-3xl">
            {firstName ? t("account.overview.greeting", { name: firstName }) : t("account.overview.greetingNoName")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("account.overview.memberSince", {
              date: new Date(memberSince).toLocaleDateString("en-IN", { month: "long", year: "numeric" }),
            })}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 divide-x divide-primary/15">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="group px-6 text-center last:pr-0">
            <span className="block font-heading text-3xl tabular-nums text-primary">{stat.count}</span>
            <span className="text-xs text-muted-foreground transition-colors group-hover:text-primary">{stat.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
