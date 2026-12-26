"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, ShoppingBag, Search } from "lucide-react";
import { IconButton } from "@/components/common/IconButton";
import { AuthModal } from "@/components/auth/AuthModal";
import { useCartStore } from "@/store/cartStore";
import { useSession } from "next-auth/react";
import { useAuthStore } from "@/store/authStore";
import { UserMenu } from "./UserMenu";
import { SearchDialog } from "./SearchDialog";
import { CartDrawer } from "@/components/cart/CartDrawer";

import { useTranslation } from "@/context/TranslationContext";
import { ROUTES } from "@/constants/routes";

function CartBadge({ count }: { count: number }) {
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.span
          key={count}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={{ type: "spring", stiffness: 600, damping: 18 }}
          className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground"
        >
          {count}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

export function NavbarActions() {
  const { data: session, status } = useSession();
  const isLoggedIn = status === "authenticated";
  const { openModal } = useAuthStore();
  const { items } = useCartStore();
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const isAdmin = session?.user && (session.user as any).role === "ADMIN";
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const { t } = useTranslation();


  return (
    <>
    <div className="flex items-center justify-end space-x-1 lg:space-x-4">

      <IconButton
        icon={Search}
        aria-label={t("search.label")}
        onClick={() => setSearchOpen(true)}
      />
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />

      <div className="hidden lg:flex">
        <UserMenu
          isLoggedIn={isLoggedIn}
          session={session}
          onAuthModalOpen={() => openModal()}
        />
      </div>

      <AuthModal />

      {isLoggedIn && !isAdmin && (
        <Link href="/wishlist">
          <IconButton
            icon={Heart}
            className="hidden md:flex"
            aria-label={t("nav.wishlist")}
          />
        </Link>
      )}

      {!isAdmin && (
        <>
          <button type="button" className="relative mr-2 md:hidden" onClick={() => setCartOpen(true)}>
            <IconButton icon={ShoppingBag} aria-label={t("nav.bag")} />
            <CartBadge count={itemCount} />
          </button>
          <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
          <Link href={ROUTES.SHOPPING_BAG} className="hidden md:block">
            <div className="relative group">
              <IconButton icon={ShoppingBag} aria-label={t("nav.bag")} />
              <CartBadge count={itemCount} />
            </div>
          </Link>
        </>
      )}
    </div>
    </>
  );
}
