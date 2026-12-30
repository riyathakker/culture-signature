"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Home, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";

import { PWA_ADMIN_TABS } from "@/constants/constants";
import { ROUTES } from "@/constants/routes";
import { useTranslation } from "@/context/TranslationContext";

export function AdminSidebar() {
  const pathname = usePathname();
  const { t } = useTranslation();
  const [signOutOpen, setSignOutOpen] = useState(false);

  const menuItems = PWA_ADMIN_TABS.filter((tab) => tab.href !== ROUTES.HOME);

  return (
    <aside className="w-64 h-screen bg-primary border-r border-border/50 fixed left-0 top-0 hidden lg:flex flex-col">
      <div className="p-8">
        <Link href={ROUTES.ADMIN.DASHBOARD} className="text-2xl admin-brand text-primary-foreground font-heading tracking-tighter">
          {t("common.brandName")}
        </Link>
        <p className="text-primary-foreground font-serif italic text-sm">{t("common.admin")}</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-4 py-2.5 text-base transition-colors",
                isActive
                  ? "bg-primary-foreground text-primary shadow-sm"
                  : "text-primary-foreground hover:bg-primary-foreground/10"
              )}
            >
              <item.icon className="w-5 h-5" />
              {t(item.labelKey)}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-primary-foreground/10 space-y-1">
        <Link
          href={ROUTES.HOME}
          className="flex items-center gap-3 rounded-lg px-4 py-2.5 text-base text-primary-foreground/80 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground w-full"
        >
          <Home className="w-4 h-4" />
          {t("admin.sidebar.store")}
        </Link>
        <button
          onClick={() => setSignOutOpen(true)}
          className="flex items-center gap-3 rounded-lg px-4 py-2.5 text-base text-primary-foreground/80 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground w-full"
        >
          <LogOut className="w-4 h-4" />
          {t("nav.account.signOut")}
        </button>
      </div>

      <ConfirmationDialog
        open={signOutOpen}
        onOpenChange={setSignOutOpen}
        onConfirm={() => signOut({ callbackUrl: ROUTES.HOME })}
        title={t("nav.account.signOut")}
        description={t("nav.account.signOutConfirm")}
        confirmText={t("nav.account.signOut")}
        variant="destructive"
      />
    </aside>
  );
}
