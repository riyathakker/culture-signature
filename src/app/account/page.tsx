"use client";

import { joinName } from "@/utils/helper";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MapPin, Loader2, Pencil, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { SectionHeader } from "@/components/common/SectionHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { AccountHelp } from "@/components/account/AccountHelp";
import { AccountPicks } from "@/components/account/AccountPicks";
import { AccountWelcome } from "@/components/account/AccountWelcome";
import { LatestOrder } from "@/components/account/LatestOrder";
import { AddressDialog } from "@/components/account/AddressDialog";
import { AddressActions } from "@/components/account/AddressActions";
import { AccountOverviewSkeleton, AddressesSkeleton } from "@/components/account/AccountSkeletons";
import { ROUTES } from "@/constants/routes";
import { useAccountStore } from "@/store/accountStore";
import { useSettled } from "@/hooks/useSettled";
import { useWishlistStore } from "@/store/wishlistStore";
import { useAddressStore } from "@/store/addressStore";
import { useTranslation } from "@/context/TranslationContext";
import { cn } from "@/lib/utils";
import { request } from "@/lib/request";

/** Turns a section into a card on laptops. */
const PANEL_CLASS = "lg:rounded-xl lg:border lg:border-border/60 lg:p-6";

export default function AccountPage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const { t } = useTranslation();
  const isAdmin = (session?.user as any)?.role === "ADMIN";

  const { user, isLoading, fetchAccount } = useAccountStore();
  const { addresses, isLoading: addressesLoading, fetchAddresses } = useAddressStore();
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const addressesSettled = useSettled(addressesLoading || status === "loading");

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: "", mobileNo: "" });
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isDangerOpen, setIsDangerOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push(ROUTES.HOME);
    if (status === "authenticated") {
      fetchAccount();
      if (!isAdmin) fetchAddresses();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const openEditProfile = () => {
    setProfileForm({
      name: session?.user?.name || "",
      mobileNo: (session?.user as any)?.mobileNo || "",
    });
    setIsEditingProfile(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setIsEditingProfile(false);
    try {
      const res = await request("/api/user/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: profileForm.name, mobileNo: profileForm.mobileNo }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || t("common.error"));
      await update({ name: profileForm.name, mobileNo: profileForm.mobileNo });
    } catch (error: any) {
      setIsEditingProfile(true);
      toast.error(error.message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const res = await request("/api/auth/delete-account", { method: "POST" });
      if (!res.ok) throw new Error(t("account.settings.messages.deleteError"));
      window.location.href = "/api/auth/signout";
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  const shownProfile = isSavingProfile ? profileForm : (session?.user as { name?: string | null; mobileNo?: string | null } | undefined);

  if (isLoading || !user) {
    return <AccountOverviewSkeleton showAddresses={!isAdmin} />;
  }

  const profileSection = (
    <section className={cn("space-y-6", !isAdmin && PANEL_CLASS)}>
      <div className="flex items-center justify-between">
        <SectionHeader className="mb-0 md:mb-0">{t("account.settings.personalInfo")}</SectionHeader>
        {!isEditingProfile && !isSavingProfile && (
          <button
            onClick={openEditProfile}
            className="text-spaced-bold text-primary hover:opacity-70 flex items-center gap-1.5"
          >
            <Pencil className="w-3 h-3" /> {t("common.edit")}
          </button>
        )}
      </div>

      {isEditingProfile ? (
        <form onSubmit={handleSaveProfile} className="space-y-6">
          <div className={cn("grid-split", !isAdmin && "lg:grid-cols-1")}>
            <div className="space-y-2">
              <Label className="text-spaced-bold">{t("common.fullName")}</Label>
              <Input
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="border-border/50 h-10"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-spaced-bold">{t("common.emailAddress")}</Label>
              <Input value={session?.user?.email ?? ""} disabled className="border-border/50 h-10" />
            </div>
            <div className="space-y-2">
              <Label className="text-spaced-bold">{t("account.settings.mobileNumber")}</Label>
              <Input
                value={profileForm.mobileNo}
                onChange={(e) => setProfileForm({ ...profileForm, mobileNo: e.target.value })}
                placeholder={t("account.settings.mobilePlaceholder")}
                className="border-border/50 h-10"
              />
            </div>
          </div>
          <div className="flex flex-row lg:flex-col gap-3">
            <Button type="submit" className="text-spaced h-10 px-8">
              {t("common.saveChanges")}
            </Button>
            <Button type="button" variant="ghost" className="h-10 px-8" onClick={() => setIsEditingProfile(false)}>
              {t("common.cancel")}
            </Button>
          </div>
        </form>
      ) : (
        <div className={cn("grid-split text-sm", !isAdmin && "lg:grid-cols-1 lg:gap-4")}>
          <div className="space-y-1">
            <p className="text-spaced-bold text-muted-foreground">{t("common.fullName")}</p>
            <p>{shownProfile?.name || "-"}</p>
          </div>
          <div className="space-y-1">
            <p className="text-spaced-bold text-muted-foreground">{t("common.emailAddress")}</p>
            <p className="break-words">{session?.user?.email}</p>
          </div>
          <div className="space-y-1">
            <p className="text-spaced-bold text-muted-foreground">{t("account.settings.mobileNumber")}</p>
            <p>{shownProfile?.mobileNo || "-"}</p>
          </div>
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-6 md:space-y-12 lg:space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {isAdmin ? profileSection : (
        <>
          <div className="hidden lg:block">
            <AccountWelcome
              name={shownProfile?.name}
              memberSince={user.createdAt}
              orderCount={user.orderCount}
              wishlistCount={wishlistCount}
              addressCount={addresses.length}
            />
          </div>

          <div className="space-y-6 md:space-y-12 lg:grid lg:grid-cols-1 lg:items-start lg:gap-6 lg:space-y-0 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="lg:order-2 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 xl:grid-cols-1">
              {profileSection}
              <div className="hidden lg:block"><AccountHelp /></div>
            </div>
            <Separator className="lg:hidden" />
            <div className="lg:space-y-6">
              <div className="hidden lg:block"><LatestOrder /></div>
              <section id="addresses" className={cn("scroll-mt-28 space-y-6", PANEL_CLASS)}>
                <div className="flex justify-between items-center gap-4">
                  <SectionHeader className="mb-0 md:mb-0">{t("account.addresses.heading")}</SectionHeader>
                  <AddressDialog />
                </div>

                {!addressesSettled && addresses.length === 0 ? (
                  <AddressesSkeleton />
                ) : addresses.length === 0 ? (
                  <EmptyState
                    icon={MapPin}
                    title={t("account.addresses.emptyTitle")}
                    description={t("account.addresses.emptyDescription")}
                    className="py-16 lg:py-6"
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-4">
                    {addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="relative border border-border/50 rounded-sm p-6 md:p-8 lg:p-5 space-y-6 hover:border-primary/50 transition-all duration-500 group bg-card shadow-sm hover:shadow-md"
                      >
                        <div>
                          <div className="space-y-1 pr-12">
                            {addr.isDefault && (
                              <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-primary">{t("account.addresses.defaultShipping")}</p>
                            )}
                            <h3 className="font-heading text-xl">{joinName(addr.firstName, addr.lastName) || session?.user?.name}</h3>
                            <div className="space-y-0.5 text-sm muted-italic leading-relaxed">
                              <p>{addr.street}</p>
                              <p>{addr.city}, {addr.state} {addr.zipCode}</p>
                              <p className="uppercase tracking-[0.2em] text-[10px] font-sans font-bold opacity-60 mt-1">{addr.country}</p>
                            </div>
                          </div>
                          <AddressActions address={addr} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>

          <div className="hidden lg:block"><AccountPicks /></div>
        </>
      )}

      <Separator />

      <section className="space-y-4">
        <button
          onClick={() => setIsDangerOpen((v) => !v)}
          className="flex items-center gap-2 text-spaced-bold text-muted-foreground hover:text-destructive transition-colors"
        >
          <ChevronDown className={cn("w-3 h-3 transition-transform", isDangerOpen && "rotate-180")} />
          {t("account.settings.dangerZone")}
        </button>

        {isDangerOpen && (
          <div className="p-6 border border-destructive/20 rounded-sm bg-destructive/5 space-y-4">
            <div className="space-y-1">
              <p className="text-sm font-bold uppercase tracking-widest text-destructive">{t("account.settings.deactivateAccount")}</p>
              <p className="text-xs muted-italic">{t("account.settings.deleteWarning")}</p>
            </div>
            <Button
              variant="destructive"
              className="uppercase tracking-widest text-[10px] h-10"
              onClick={() => setIsDeleteDialogOpen(true)}
              disabled={isDeleting}
            >
              {isDeleting && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
              {t("account.settings.permanentlyDelete")}
            </Button>
          </div>
        )}
      </section>

      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteAccount}
        title={t("account.settings.deleteDialogTitle")}
        description={t("account.settings.deleteDialogDescription")}
        confirmText={t("account.settings.deleteConfirm")}
        variant="destructive"
        isLoading={isDeleting}
      />
    </div>
  );
}
