"use client";

import { AUTH_PATHS } from "@/constants/constants";
import { usePathname } from "next/navigation";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { MobileFloatingCart } from "@/components/cart/MobileFloatingCart";
import { PWABottomNav } from "@/components/pwa/PWABottomNav";
import { PWAInstallPrompt } from "@/components/pwa/PWAInstallPrompt";
import { PWAPageHeader } from "@/components/pwa/PWAPageHeader";

export function ConditionalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const isAuthPage = AUTH_PATHS.some((p) => pathname.startsWith(p));
  const isHome = pathname === "/";
  const isAdmin = pathname.startsWith("/admin");
  const isAccount = pathname.startsWith("/account");
  const showPWAHeader = !isAuthPage && !isHome && !isAdmin && !isAccount;

  if (isAuthPage) {
    return <>{children}</>;
  }

  return (
    <>
      {!isAdmin && (
        <div className="pwa-hide">
          <Header />
        </div>
      )}
      {showPWAHeader && <PWAPageHeader />}
      {children}
      {!isAdmin && (
        <>
          <div className={isHome ? "pwa-hide bg-section-tint" : "pwa-hide bg-background"}>
            <Footer />
          </div>
          <div className="pwa-hide">
            <MobileFloatingCart />
          </div>
        </>
      )}
      <PWABottomNav />
      <PWAInstallPrompt />
    </>
  );
}
