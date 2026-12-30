"use client";

import { PENDING_GUEST_MERGE_KEY } from "@/constants/constants";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";
import { useAccountStore } from "@/store/accountStore";
import { useAddressStore } from "@/store/addressStore";
import { useOrderStore } from "@/store/orderStore";
import { useDamageReportStore } from "@/store/damageReportStore";
import { useSession } from "next-auth/react";
import { ResetPasswordLauncher } from "@/components/auth/ResetPasswordLauncher";

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminPanel = pathname.startsWith("/admin");
  const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/signup");
  const isHome = pathname === "/";
  const isAccount = pathname.startsWith("/account");
  const {
    fetchWishlist,
    clearWishlist,
    setIsAuthenticated: setWishlistAuthenticated,
    mergeGuestWishlistOnLogin,
    clearLocalWishlist,
  } = useWishlistStore();
  const { fetchCart, setIsAuthenticated, mergeGuestCartOnLogin, clearLocalCart } = useCartStore();
  const { status } = useSession();
  const prevStatus = useRef(status);

  useEffect(() => {
    useCartStore.persist.rehydrate();
    useWishlistStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    if (isAdminPanel) return;

    setIsAuthenticated(status === "authenticated");
    setWishlistAuthenticated(status === "authenticated");
    if (status === "authenticated") {
      const pendingMerge = sessionStorage.getItem(PENDING_GUEST_MERGE_KEY);
      sessionStorage.removeItem(PENDING_GUEST_MERGE_KEY);
      // Merge any guest wishlist/cart on the actual guest→auth transition;
      // otherwise (e.g. refresh while already logged in) just load the server state.
      if (prevStatus.current === "unauthenticated" || pendingMerge) {
        mergeGuestWishlistOnLogin();
        mergeGuestCartOnLogin();
      } else {
        fetchWishlist();
        fetchCart();
      }
    }
    // Clear local stores when the session ends (server cart/wishlist are preserved).
    if (prevStatus.current === "authenticated" && status === "unauthenticated") {
      clearWishlist();
      clearLocalWishlist();
      clearLocalCart();
      useOrderStore.setState({ myOrders: [], lastFetchedMyOrders: null });
      useDamageReportStore.setState({ myReports: [], lastFetchedMine: null, reports: [], lastFetched: null });
      useAccountStore.setState({ user: null, lastFetched: null });
      useAddressStore.setState({ addresses: [], lastFetched: null });
    }
    prevStatus.current = status;
  }, [
    isAdminPanel,
    status,
    fetchWishlist,
    fetchCart,
    setIsAuthenticated,
    setWishlistAuthenticated,
    clearWishlist,
    clearLocalWishlist,
    mergeGuestWishlistOnLogin,
    mergeGuestCartOnLogin,
    clearLocalCart,
  ]);

  const showPWAHeader = !isAdminPanel && !isAuthPage && !isHome && !isAccount;

  return (
    <main className={cn(
      "flex-grow transition-all duration-500 pwa-main-content",
      !isAdminPanel && !isAuthPage && !isAccount && " pt-[88px] md:pt-[115px]",
      isAccount && "pt-[88px] md:pt-[115px] lg:pt-[110px] [@media(display-mode:standalone)]:!pt-0",
      showPWAHeader && "pwa-page-content",
    )}>
      <ResetPasswordLauncher />
      {isAdminPanel ? (
        children
      ) : (
        // Subtle fade-up on each route change. Keyed on pathname (not search
        // params) so applying filters on a listing page doesn't re-flash.
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {children}
        </motion.div>
      )}
    </main>
  );
}
