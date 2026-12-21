"use client";

import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/TranslationContext";

interface ResetLinkSentProps {
  email: string;
  resendIn: number;
  onResend: () => void;
}

/** Shown after a reset link is requested; the wording is the same whether or not the account exists. */
export function ResetLinkSent({ email, resendIn, onResend }: ResetLinkSentProps) {
  const { t } = useTranslation();
  return (
    <div role="status" className="space-y-4 text-center">
      <MailCheck className="mx-auto h-8 w-8 text-primary" />
      <p className="font-heading text-lg text-foreground">{t("auth.forgotPassword.sentTitle")}</p>
      <p className="text-sm text-muted-foreground font-serif italic">
        {t("auth.forgotPassword.sent", { email })}
      </p>
      <p className="text-xs text-muted-foreground">{t("auth.forgotPassword.sentHint")}</p>
      <Button type="button" variant="outline" onClick={onResend} disabled={resendIn > 0} className="w-full">
        {resendIn > 0 ? t("auth.signup.resendIn", { seconds: resendIn.toString() }) : t("auth.forgotPassword.resend")}
      </Button>
    </div>
  );
}
