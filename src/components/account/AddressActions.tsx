"use client";

import { useState } from "react";
import { Edit2, Trash2, MapPin, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { AddressDialog } from "./AddressDialog";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { useTranslation } from "@/context/TranslationContext";

import { useAddressStore } from "@/store/addressStore";

interface AddressActionsProps {
  address: any;
}

export function AddressActions({ address }: AddressActionsProps) {
  const { deleteAddress, setDefaultAddress } = useAddressStore();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const router = useRouter();

  const onDelete = async () => {
    setIsLoading(true);
    try {
      await deleteAddress(address.id);

      toast.success(t("account.addresses.messages.deleted"));
      setIsDeleteDialogOpen(false);
      router.refresh();
    } catch {
      toast.error(t("common.error"));
    } finally {
      setIsLoading(false);
    }
  };

  const onSetDefault = async () => {
    setIsLoading(true);
    try {
      await setDefaultAddress(address);

      toast.success(t("account.addresses.messages.defaultUpdated"));
      router.refresh();
    } catch {
      toast.error(t("common.error"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="absolute top-4 right-4 flex gap-1 md:top-6 md:right-6">
        <AddressDialog
          address={address}
          trigger={
            <button className="p-2 text-muted-foreground hover:text-primary transition-colors">
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          }
        />
        <button
          onClick={() => setIsDeleteDialogOpen(true)}
          disabled={isLoading}
          className="p-2 text-muted-foreground hover:text-destructive transition-colors disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {!address.isDefault && (
        <div className="pt-2">
          <button
            onClick={onSetDefault}
            disabled={isLoading}
            className="flex items-center gap-2 text-spaced-bold font-bold text-muted-foreground hover:text-primary bg-secondary/30 hover:bg-primary/5 px-3 py-1.5 rounded-full transition-all duration-300 disabled:opacity-50 group/btn"
          >
            {isLoading ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <MapPin className="w-3 h-3 group-hover/btn:animate-bounce" />
            )}
            {t("account.addresses.setDefault")}
          </button>
        </div>
      )}

      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={onDelete}
        title={t("account.addresses.removeTitle")}
        description={t("account.addresses.removeDescription", { street: address.street })}
        confirmText={t("account.addresses.removeConfirm")}
        isLoading={isLoading}
      />
    </div>
  );
}
