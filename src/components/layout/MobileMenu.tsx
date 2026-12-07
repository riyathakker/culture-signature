"use client";

import {
  Menu,
  ShoppingBag,
  Heart,
  LayoutDashboard,
  LogOut,
  Search,
  Plus,
  Minus,
  ChevronRight,
  Package,
  X,
} from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { IconButton } from "@/components/common/IconButton";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { toast } from "sonner";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { navigationLinks } from "@/constants/constants";
import { useCartStore } from "@/store/cartStore";
import { useCategoryStore } from "@/store/categoryStore";
import { optimizeImage } from "@/lib/imageUrl";
import { cn } from "@/lib/utils";
import { SearchDialog } from "@/components/layout/navbar/SearchDialog";

import { useTranslation } from "@/context/TranslationContext";
import { ROUTES } from "@/constants/routes";
import { Button } from "../ui/button";

function CategoryQuickGrid({ onNavigate }: { onNavigate: () => void }) {
  const { t } = useTranslation();
  const { categories, fetchCategories } = useCategoryStore();

  useEffect(() => {
    fetchCategories();
  }, []);

  const visible = categories
    .filter((cat) => (cat._count?.products ?? 0) > 0)
    .slice(0, 6);

  if (visible.length === 0) return null;

  return (
    <div className="space-y-3 pb-4">
      <div className="grid grid-cols-3 gap-3">
        {visible.map((cat) => (
          <Link
            key={cat.id}
            href={`/categories/${cat.id}`}
            onClick={onNavigate}
            className="group flex flex-col items-center gap-2 rounded-2xl bg-secondary/30 p-3 text-center transition-colors hover:bg-secondary/50"
          >
            <div className="relative w-14 h-14 shrink-0 rounded-full overflow-hidden bg-background ring-1 ring-border/40">
              {cat.image ? (
                <img
                  src={optimizeImage(cat.image, 150)}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-lg font-heading uppercase text-foreground/30">
                    {cat.name ? cat.name[0] : "?"}
                  </span>
                </div>
              )}
            </div>
            <span className="text-xs font-medium leading-tight text-foreground group-hover:text-primary transition-colors">
              {cat.name}
            </span>
          </Link>
        ))}
      </div>
      {categories.length > visible.length && (
        <Link
          href={ROUTES.CATEGORIES}
          onClick={onNavigate}
          className="block text-center text-xs uppercase tracking-widest text-primary hover:underline"
        >
          {t("nav.viewAllCategories")}
        </Link>
      )}
    </div>
  );
}

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [isSignOutDialogOpen, setIsSignOutDialogOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const isLoggedIn = status === "authenticated";
  const isAdmin = (session?.user as any)?.role === "ADMIN";
  const { items } = useCartStore();
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const { t } = useTranslation();

  const getTranslatedName = (name: string) => {
    switch (name) {
      case "Home": return t("nav.links.home");
      case "New Arrivals": return t("nav.links.newArrivals");
      case "Collections": return t("nav.links.collections");
      case "Categories": return t("nav.links.categories");
      default: return name;
    }
  };

  const closeAndNavigate = () => setOpen(false);

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <IconButton icon={Menu} variant="secondary" className="lg:hidden" aria-label="Menu" />
          }
        />
        <SheetContent side="left" className="w-full sm:max-w-sm flex flex-col p-0" showCloseButton={false}>
          <SheetHeader className="px-6 py-4 border-b">
            <div className="flex items-center justify-between">
              <SheetTitle className="font-heading text-xl tracking-tighter uppercase">
                Culture Signature
              </SheetTitle>
              <SheetClose className="text-muted-foreground hover:text-foreground transition-colors p-1 -mr-1">
                <X className="w-5 h-5" />
                <span className="sr-only">Close</span>
              </SheetClose>
            </div>
          </SheetHeader>

          <div className="px-6 py-3 border-b">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setSearchOpen(true);
              }}
              className="flex w-full items-center gap-2 rounded-lg border border-border/60 bg-secondary/30 px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-secondary/50"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="truncate">{t("nav.searchTeaser")}</span>
            </button>
          </div>

            <div className="px-6 py-2 overflow-y-auto flex-1 min-h-0">
              <nav>
                {navigationLinks.map((item) => {
                  if (item.name === "Categories") {
                    return (
                      <div key={item.name} className="border-b border-border/20 last:border-0">
                        <button
                          type="button"
                          onClick={() => setCategoriesOpen((v) => !v)}
                          className="flex w-full items-center justify-between py-4 group"
                        >
                          <span className="text-lg font-serif group-hover:text-primary transition-colors">
                            {getTranslatedName(item.name)}
                          </span>
                          {categoriesOpen ? (
                            <Minus className="w-4 h-4 text-muted-foreground" />
                          ) : (
                            <Plus className="w-4 h-4 text-muted-foreground" />
                          )}
                        </button>
                        {categoriesOpen && (
                          <CategoryQuickGrid onNavigate={closeAndNavigate} />
                        )}
                      </div>
                    );
                  }

                  const isActive = pathname === item.href;
                  const showArrow = item.name === "New Arrivals" || item.name === "Collections";

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={closeAndNavigate}
                      className="flex items-center justify-between group py-4 border-b border-border/20 last:border-0"
                    >
                      <span
                        className={cn(
                          "flex items-center gap-2 text-lg font-serif transition-colors",
                          isActive ? "text-primary" : "text-foreground group-hover:text-primary"
                        )}
                      >
                        {isActive && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
                        {getTranslatedName(item.name)}
                      </span>
                      {showArrow && (
                        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>

          <div className="px-6 py-4 border-t space-y-4">
            {isAdmin ? (
              <div className="space-y-2">
                <Link
                  href={ROUTES.ADMIN.PRODUCTS}
                  onClick={closeAndNavigate}
                  className="flex items-center justify-center gap-2 rounded-lg bg-primary py-3 text-sm font-semibold uppercase tracking-widest text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  {t("nav.account.adminPanel")}
                </Link>
                <Button
                  onClick={() => setIsSignOutDialogOpen(true)}
                  className="flex w-full items-center justify-center gap-2 text-xs uppercase tracking-widest text-destructive transition-colors hover:text-destructive/80"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {t("nav.account.signOut")}
                </Button>
              </div>
            ) : isLoggedIn ? (
              <div className="space-y-4">
                <Link
                  href={ROUTES.ACCOUNT.DASHBOARD}
                  onClick={closeAndNavigate}
                  className="flex items-center gap-3"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold uppercase text-primary-foreground">
                    {(session?.user?.name?.[0] || session?.user?.email?.[0] || "U").toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {session?.user?.name || t("nav.account.myAccount")}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {session?.user?.email}
                    </p>
                  </div>
                </Link>

                <div className="grid grid-cols-3 gap-3">
                  <Link
                    href={ROUTES.ACCOUNT.ORDERS}
                    onClick={closeAndNavigate}
                    className="flex flex-col items-center gap-1.5 rounded-xl bg-secondary/30 py-3 text-xs text-foreground transition-colors hover:bg-secondary/50"
                  >
                    <Package className="w-4 h-4" />
                    Orders
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={closeAndNavigate}
                    className="flex flex-col items-center gap-1.5 rounded-xl bg-secondary/30 py-3 text-xs text-foreground transition-colors hover:bg-secondary/50"
                  >
                    <Heart className="w-4 h-4" />
                    Wishlist
                  </Link>
                  <Link
                    href={ROUTES.SHOPPING_BAG}
                    onClick={closeAndNavigate}
                    className="flex flex-col items-center gap-1.5 rounded-xl bg-secondary/30 py-3 text-xs text-foreground transition-colors hover:bg-secondary/50"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {itemCount > 0 ? `Bag (${itemCount})` : "Bag"}
                  </Link>
                </div>

                <button
                  onClick={() => setIsSignOutDialogOpen(true)}
                  className="flex w-full items-center justify-center gap-2 text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {t("nav.account.signOut")}
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <Link
                    href={ROUTES.SHOPPING_BAG}
                    onClick={closeAndNavigate}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border/60 py-2.5 text-sm text-foreground transition-colors hover:bg-secondary/30"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{t("cart.page.title")}</span>
                    {itemCount > 0 && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                        {itemCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={closeAndNavigate}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border/60 py-2.5 text-sm text-foreground transition-colors hover:bg-secondary/30"
                  >
                    <Heart className="w-4 h-4" />
                    <span>{t("nav.wishlist")}</span>
                  </Link>
                </div>
                <Button
                  onClick={() => {
                    setOpen(false);
                    router.push("/login");
                  }}
                  className="w-full bg-primary text-sm font-semibold uppercase tracking-widest text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  {t("nav.account.signInOrCreate")}
                </Button>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />

      <ConfirmationDialog
        open={isSignOutDialogOpen}
        onOpenChange={setIsSignOutDialogOpen}
        onConfirm={() => {
          setOpen(false);
          signOut({ callbackUrl: "/" });
          toast.success(t("nav.account.signOutSuccess"));
        }}
        title={t("nav.account.signOut")}
        description={t("nav.account.signOutConfirm")}
        confirmText={t("nav.account.signOut")}
        variant="destructive"
      />
    </>
  );
}
