"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/TranslationContext";
import { cn } from "@/lib/utils";
import { useOrderStore } from "@/store/orderStore";

interface ParcelAnswerProps {
  orderId: string;
  token?: string;
  notReceived: boolean;
  onSaved?: (received: boolean) => void;
  className?: string;
}

export function ParcelAnswer({ orderId, token, notReceived, onSaved, className }: ParcelAnswerProps) {
  const { t } = useTranslation();
  const answerParcel = useOrderStore((s) => s.answerParcel);
  const [saving, setSaving] = useState(false);

  const answer = async (received: boolean) => {
    setSaving(true);
    const saved = await answerParcel(orderId, received, token);
    setSaving(false);
    if (saved) onSaved?.(received);
  };

  return (
    <div className={cn("flex gap-3", className)}>
      <Button className="h-11 px-6" disabled={saving} onClick={() => answer(true)}>{t("parcel.yes")}</Button>
      {!notReceived && (
        <Button variant="outline" className="h-11 px-6" disabled={saving} onClick={() => answer(false)}>{t("parcel.no")}</Button>
      )}
    </div>
  );
}
