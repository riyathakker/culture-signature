"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { ROUTES } from "@/constants/routes";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { useTranslation } from "@/context/TranslationContext";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { usePWA } from "@/hooks/usePWA";

const PATH_LABELS: { prefix: string; labelKey: string }[] = [
  { prefix: "/account/orders", labelKey: "account.orders.heading" },
  { prefix: "/account", labelKey: "common.myAccount" },
  { prefix: "/new-arrivals", labelKey: "nav.links.newArrivals" },
  { prefix: "/collections", labelKey: "nav.links.collections" },
  { prefix: "/categories", labelKey: "common.categories" },
  { prefix: "/bag", labelKey: "pwa.titles.bag" },
  { prefix: "/product", labelKey: "pwa.titles.product" },
  { prefix: "/wishlist", labelKey: "pwa.titles.wishlist" },
  { prefix: "/about-us", labelKey: "about.breadcrumb" },
  { prefix: "/contact-us", labelKey: "pwa.titles.contact" },
  { prefix: "/faq", labelKey: "home.faq.breadcrumb" },
];

export function PWAPageHeader() {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const pathname = usePathname();
  const user = session?.user;
  const [signOutOpen, setSignOutOpen] = useState(false);

  const initials = user?.name
    ? user.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()
    : user?.email
      ? user.email[0].toUpperCase()
      : "G";

  const isPWA = usePWA();
  const subtitle =
    (() => { const match = PATH_LABELS.find((p) => pathname.startsWith(p.prefix)); return match ? t(match.labelKey) : ""; })();

  return (
    <>
      <header
        className="hidden [@media(display-mode:standalone)]:!flex fixed top-0 left-0 right-0 z-50 bg-primary px-4 pb-3 items-center justify-between"
        style={{ paddingTop: "calc(0.75rem + env(safe-area-inset-top))" }}
      >
        <div className="flex items-center gap-2 min-w-0">
          {!isPWA && <MobileMenu />}
          <Link href={ROUTES.HOME} className="text-base text-primary-foreground font-heading tracking-tighter leading-none min-w-0">
            {t("common.brandName")}
            {subtitle && (
              <span className="block text-primary-foreground/60 font-serif italic text-[11px] font-normal truncate">
                {subtitle}
              </span>
            )}
          </Link>
        </div>

        {user && (
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setSignOutOpen(true)}
              className="text-primary-foreground/60 hover:text-primary-foreground transition-colors"
              aria-label={t("nav.account.signOut")}
            >
              <LogOut className="w-5 h-5" />
            </button>

            <div className="w-8 h-8 rounded-full bg-primary-foreground flex items-center justify-center shrink-0">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name ?? t("common.user")}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-primary text-xs font-bold">{initials}</span>
              )}
            </div>
          </div>
        )}
      </header>

      <ConfirmationDialog
        open={signOutOpen}
        onOpenChange={setSignOutOpen}
        onConfirm={() => {
          signOut({ redirect: false }).then(() => {
            window.location.href = ROUTES.HOME;
          });
        }}
        title={t("nav.account.signOut")}
        description={t("nav.account.signOutConfirm")}
        confirmText={t("nav.account.signOut")}
        variant="destructive"
      />
    </>
  );
}
