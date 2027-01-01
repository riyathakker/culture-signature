"use client";

import { ACCOUNT_HOME_NAV_ITEM, ACCOUNT_NAV_ITEMS } from "@/constants/constants";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import { useSession } from "next-auth/react";
import { ROUTES } from "@/constants/routes";
import { useTranslation } from "@/context/TranslationContext";

export function AccountSidebar() {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const isAdmin = session?.user && (session.user as any).role === "ADMIN";
  const pathname = usePathname();

  // Admins have no orders of their own.
  const filteredNavItems = isAdmin
    ? [...ACCOUNT_NAV_ITEMS.filter((item) => item.id === "overview"), ACCOUNT_HOME_NAV_ITEM]
    : ACCOUNT_NAV_ITEMS;

  return (
    <aside className="w-full lg:w-56 shrink-0 space-y-8 [@media(display-mode:standalone)]:hidden">
      <div className="hidden lg:block space-y-1 lg:sticky lg:top-28">
        {filteredNavItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== ROUTES.ACCOUNT.DASHBOARD && pathname.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center justify-between px-4 py-3 rounded-sm transition-all group",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "hover:bg-secondary/50 text-muted-foreground hover:text-foreground"
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon className={cn("w-4 h-4", isActive ? "" : "text-primary opacity-60 group-hover:opacity-100")} />
                <span className="text-spaced-bold">{t(item.labelKey)}</span>
              </div>
              {isActive && <ChevronRight className="w-3 h-3" />}
            </Link>
          );
        })}
      </div>

      {/* Mobile Tab Nav - hidden in PWA mode (bottom tabs handle navigation) */}
      <div className="lg:hidden pwa-hide">
        <div className="flex items-stretch gap-1 rounded-lg border border-border/40 bg-primary/10 p-1">
          {filteredNavItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== ROUTES.ACCOUNT.DASHBOARD && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex-1 flex items-center justify-center text-center px-1.5 py-2.5 rounded-lg transition-all",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground active:bg-secondary/60"
                )}
              >
                <span className="text-[9px] leading-tight uppercase tracking-wide font-bold">
                  {t(item.labelKey)}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
