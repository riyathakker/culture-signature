"use client";

import { useCartStore } from "@/store/cartStore";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/context/TranslationContext";
import { ROUTES } from "@/constants/routes";

export function MobileFloatingCart() {
  const { t } = useTranslation();
  const pathname = usePathname();
  const { items } = useCartStore();
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const [isBackToTopVisible, setIsBackToTopVisible] = useState(false);
  const [isOverFooter, setIsOverFooter] = useState(false);

  const isAdminPage = pathname?.startsWith("/admin");
  const isBagPage = pathname === ROUTES.SHOPPING_BAG || pathname?.startsWith("/bag/checkout");

  useEffect(() => {
    const handleScroll = () => {
      setIsBackToTopVisible(window.pageYOffset > 400);

      // The footer is the same dark maroon as this button — once it's in
      // view, switch to a light tint so it stays visible.
      const footer = document.querySelector("footer");
      setIsOverFooter(footer ? footer.getBoundingClientRect().top < window.innerHeight : false);
    };
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (itemCount === 0 || isAdminPage || isBagPage) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.5, y: isBackToTopVisible ? -64 : 0 }}
        animate={{
          opacity: 1,
          scale: 1,
          y: isBackToTopVisible ? -64 : 0,
        }}
        exit={{ opacity: 0, scale: 0.5, y: isBackToTopVisible ? -64 : 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="fixed right-6 bottom-8 z-50 md:hidden"
      >
        <Link href={ROUTES.SHOPPING_BAG}>
          <button
            className={`p-4 rounded-full shadow-2xl transition-all hover:scale-110 active:scale-95 group relative ${isOverFooter ? "bg-section-tint text-primary" : "bg-primary text-primary-foreground"}`}
            aria-label={t("cart.goToBag")}
          >
            <div className="absolute inset-0 rounded-full overflow-hidden bg-luxury-gradient opacity-20 group-hover:opacity-40 transition-opacity" />
            <ShoppingBag className="w-5 h-5 relative z-10" />
            <span className="absolute -top-1 -right-1 bg-white text-primary text-[10px] min-w-5 h-5 px-1 flex items-center justify-center rounded-full font-bold shadow-sm border border-primary/10">
              {itemCount > 99 ? "99+" : itemCount}
            </span>
          </button>
        </Link>
      </motion.div>
    </AnimatePresence>
  );
}
