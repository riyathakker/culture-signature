"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/context/TranslationContext";
import { MAX_PASSWORD_LENGTH } from "@/constants/constants";
import type { useAuthForm } from "@/hooks/useAuthForm";
import { FieldError } from "./FieldError";
import { PasswordStrength } from "./PasswordStrength";

interface ResetPasswordFormProps {
  form: ReturnType<typeof useAuthForm>;
  /** The link was bad/expired — let the user ask for another. */
  onRequestNewLink: () => void;
}

/** "Choose a new password" step, shared by the sign-in dialog (desktop) and the /login page (mobile). */
export function ResetPasswordForm({ form, onRequestNewLink }: ResetPasswordFormProps) {
  const { t } = useTranslation();
  const [show, setShow] = useState(false);
  const { password, confirm, errors, isLoading } = form;

  return (
    <form onSubmit={form.handleSubmit} noValidate className="space-y-5 mb-[12px]">
      <div className="space-y-2">
        <Label htmlFor="new-password" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          {t("auth.resetPassword.newPassword")} <span className="text-primary">*</span>
        </Label>
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            id="new-password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            maxLength={MAX_PASSWORD_LENGTH}
            placeholder={t("auth.common.passwordPlaceholder")}
            value={password}
            onChange={(e) => form.setPassword(e.target.value)}
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "new-password-error" : undefined}
            className="pl-11 pr-12 input-luxury w-full"
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? t("auth.common.hidePassword") : t("auth.common.showPassword")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
          >
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <FieldError id="new-password-error" message={errors.password} />
        {password.length > 0 && <PasswordStrength password={password} />}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirm-password" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          {t("auth.resetPassword.confirmPassword")} <span className="text-primary">*</span>
        </Label>
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            id="confirm-password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            maxLength={MAX_PASSWORD_LENGTH}
            placeholder={t("auth.resetPassword.confirmPlaceholder")}
            value={confirm}
            onChange={(e) => form.setConfirm(e.target.value)}
            aria-invalid={!!errors.confirm}
            aria-describedby={errors.confirm ? "confirm-password-error" : undefined}
            className="pl-11 input-luxury w-full"
          />
        </div>
        <FieldError id="confirm-password-error" message={errors.confirm} />
      </div>

      {errors.token && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {errors.token}{" "}
          <button type="button" onClick={onRequestNewLink} className="font-bold underline underline-offset-4">
            {t("auth.resetPassword.requestNew")}
          </button>
        </div>
      )}

      <Button type="submit" disabled={isLoading} className="w-full btn-luxury">
        {isLoading ? t("auth.common.processing") : t("auth.resetPassword.submit")}
      </Button>
    </form>
  );
}
