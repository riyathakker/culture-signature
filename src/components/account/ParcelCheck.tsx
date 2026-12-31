"use client";

import { useState } from "react";
import Link from "next/link";
import { ProductImage } from "@/components/common/ProductImage";
import { buttonVariants } from "@/components/ui/button";
import { ParcelAnswer } from "@/components/account/ParcelAnswer";
import { CONTACT_EMAIL } from "@/constants/constants";
import { ROUTES } from "@/constants/routes";
import { useTranslation } from "@/context/TranslationContext";
import { cn } from "@/lib/utils";
import { OrderStatus } from "@/types";

interface ParcelCheckProps {
  orderId: string;
  token: string;
  status: OrderStatus;
  notReceived: boolean;
  items: { id: string; name: string; image?: string }[];
}

export function ParcelCheck({ orderId, token, status: savedStatus, notReceived: savedNotReceived, items }: ParcelCheckProps) {
  const { t } = useTranslation();
  const [answer, setAnswer] = useState<boolean | null>(null);
  const delivered = savedStatus === "DELIVERED" || answer === true;
  const closed = !delivered && savedStatus !== "SHIPPED";
  const notReceived = !delivered && (savedNotReceived || answer === false);

  const state = delivered ? "received" : closed ? "closed" : notReceived ? "waiting" : "ask";

  return (
    <section className="mx-auto max-w-md px-5 py-10 md:py-16 text-center space-y-6">
      <div className="flex justify-center gap-3">
        {items.slice(0, 3).map((item) => (
          <div key={item.id} className="relative w-20 h-24 overflow-hidden rounded-md bg-secondary/30">
            <ProductImage src={item.image} alt={item.name} width={160} sizes="80px" className="object-cover" />
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <h1 className="font-heading text-2xl md:text-3xl">{t(`parcel.${state}.title`)}</h1>
        <p className="text-sm text-muted-foreground">{t(`parcel.${state}.text`, { email: CONTACT_EMAIL })}</p>
      </div>
      {delivered && (
        <Link href={`${ROUTES.ACCOUNT.ORDERS}/${orderId}`} className={cn(buttonVariants(), "h-11 px-8")}>
          {t("parcel.leaveReview")}
        </Link>
      )}
      {!delivered && !closed && (
        <ParcelAnswer orderId={orderId} token={token} notReceived={notReceived} onSaved={setAnswer} className="justify-center" />
      )}
    </section>
  );
}
