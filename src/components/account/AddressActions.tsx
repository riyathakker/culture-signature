"use client";

import { useState } from "react";
import { Edit2, Trash2, MapPin } from "lucide-react";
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
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const router = useRouter();

  const onDelete = () => {
    deleteAddress(address.id)
      .then(() => router.refresh())
      .catch(() => toast.error(t("common.error")));
  };

  const onSetDefault = () => {
    setDefaultAddress(address)
      .then(() => router.refresh())
      .catch(() => toast.error(t("common.error")));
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
          className="p-2 text-muted-foreground hover:text-destructive transition-colors disabled:opacity-50"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {!address.isDefault && (
        <div className="pt-2">
          <button
            onClick={onSetDefault}
            className="flex items-center gap-2 text-spaced-bold font-bold text-muted-foreground hover:text-primary bg-secondary/30 hover:bg-primary/5 px-3 py-1.5 rounded-full transition-all duration-300 disabled:opacity-50 group/btn"
          >
            <MapPin className="w-3 h-3 group-hover/btn:animate-bounce" />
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
      />
    </div>
  );
}
