"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, User, Mail, Lock } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { getSession } from "next-auth/react";
import { useRouter } from "nextjs-toploader/app";

interface AuthModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

import { useTranslation } from "@/context/TranslationContext";
import { useAuthForm, type AuthView } from "@/hooks/useAuthForm";
import { FieldError } from "./FieldError";
import { GoogleSignIn } from "./GoogleSignIn";
import { ResetLinkSent } from "./ResetLinkSent";
import { ResetPasswordForm } from "./ResetPasswordForm";
import { PasswordStrength } from "./PasswordStrength";

export function AuthModal({ open: openProp, onOpenChange: onOpenChangeProp }: AuthModalProps) {
  const { t } = useTranslation();
  const { isModalOpen, callbackUrl, closeModal, initialView, resetToken } = useAuthStore();
  const open = openProp ?? isModalOpen;
  const onOpenChange = onOpenChangeProp ?? ((val: boolean) => { if (!val) closeModal(); });
  const [view, setView] = useState<AuthView>("login");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  // On mobile, redirect to the login page instead of showing the modal
  useEffect(() => {
    if (open && window.innerWidth < 768) {
      onOpenChange(false);
      const query = resetToken
        ? `?view=reset-password&token=${encodeURIComponent(resetToken)}`
        : callbackUrl ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : "";
      router.push(`/login${query}`);
    }
  }, [open]);

  // Opened from a link (e.g. the reset email) → land on that view; closing leaves no reset form behind.
  // (State adjusted during render rather than in an effect, like useAuthForm does.)
  const syncKey = open ? `open:${initialView ?? ""}` : "closed";
  const [lastSyncKey, setLastSyncKey] = useState(syncKey);
  if (lastSyncKey !== syncKey) {
    setLastSyncKey(syncKey);
    if (open && initialView) setView(initialView);
    else if (!open && view === "reset-password") setView("login");
  }

  const form = useAuthForm({
    view,
    resetToken,
    onPasswordReset: () => setView("login"),
    onSignedIn: async () => {
      onOpenChange(false);
      const session = await getSession();
      const role = (session?.user as any)?.role;
      if (role === "ADMIN") {
        window.location.href = "/admin";
      } else if (callbackUrl) {
        router.push(callbackUrl);
      } else {
        router.refresh();
      }
    },
    onAutoLoginFailed: () => setView("login"),
  });
  const { name, email, password, code, otpSent, isLoading, errors, resendIn } = form;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] gap-0 p-0 border-none bg-background rounded-xl overflow-y-auto max-h-[95dvh] shadow-2xl [&>button]:text-white [&>button]:opacity-100">
        <div className="relative h-18 bg-primary flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-luxury-gradient opacity-20" />
          <h2 className="text-secondary font-heading text-xl tracking-widest uppercase relative z-10">
            {t("common.brandName")}
          </h2>
        </div>

        <div className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <h3 className="text-2xl font-bold tracking-tight text-foreground">
              {view === "login" && t("auth.login.title")}
              {view === "signup" && t("auth.signup.title")}
              {view === "forgot-password" && t("auth.forgotPassword.title")}
              {view === "reset-password" && t("auth.resetPassword.title")}
            </h3>
            <p className="text-sm muted-italic">
              {view === "login" && t("auth.login.description")}
              {view === "signup" && t("auth.signup.description")}
              {view === "forgot-password" && t("auth.forgotPassword.description")}
              {view === "reset-password" && t("auth.resetPassword.description")}
            </p>
          </div>

          {view === "reset-password" ? (
            <ResetPasswordForm form={form} onRequestNewLink={() => setView("forgot-password")} />
          ) : view === "forgot-password" && form.resetSent ? (
            <ResetLinkSent email={email.trim()} resendIn={resendIn} onResend={form.handleResendReset} />
          ) : (
          <form onSubmit={form.handleSubmit} noValidate className="space-y-5 mb-[12px]">
            {view === "signup" && (
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  {t("common.fullName")} {view === "signup" && <span className="text-primary">*</span>}
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="name"
                    placeholder={t("auth.signup.fullNamePlaceholder")}
                    value={name}
                    onChange={(e) => form.setName(e.target.value)}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? "name-error" : undefined}
                    className="pl-10 input-luxury"
                  />
                </div>
                <FieldError id="name-error" message={errors.name} />
              </div>
            )}

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <Label htmlFor="email" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  {t("auth.common.email")} <span className="text-primary">*</span>
                </Label>
                {view === "login" && (
                  <div className="flex items-center space-x-2">
                    <Label htmlFor="remember" className="text-xs font-medium text-muted-foreground cursor-pointer">{t("auth.login.remember")}</Label>
                  </div>
                )}
              </div>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder={t("auth.common.emailPlaceholder")}
                  value={email}
                  onChange={(e) => form.setEmail(e.target.value)}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  className="pl-11 input-luxury w-full"
                />
              </div>
              <FieldError id="email-error" message={errors.email} />
            </div>

            {view !== "forgot-password" && (
              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <Label htmlFor="password" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    {t("auth.common.password")} <span className="text-primary">*</span>
                  </Label>
                  {view === "login" && (
                    <button
                      type="button"
                      onClick={() => setView("forgot-password")}
                      className="text-xs font-bold text-muted-foreground hover:text-primary transition-colors"
                    >
                      {t("auth.login.forgotPassword")}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    maxLength={view === "signup" ? 15 : undefined}
                    value={password}
                    onChange={(e) => form.setPassword(e.target.value)}
                    aria-invalid={!!errors.password}
                    aria-describedby={errors.password ? "password-error" : undefined}
                    className="pl-11 pr-12 input-luxury w-full"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <FieldError id="password-error" message={errors.password} />
                {view === "signup" && password.length > 0 && <PasswordStrength password={password} />}
              </div>
            )}

            {view === "signup" && otpSent && (
              <div className="space-y-2">
                <Label htmlFor="code" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  {t("auth.signup.codeLabel")} <span className="text-primary">*</span>
                </Label>
                <Input
                  id="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="••••••"
                  value={code}
                  onChange={(e) => form.setCode(e.target.value)}
                  aria-invalid={!!errors.code}
                  aria-describedby={errors.code ? "code-error" : undefined}
                  className="input-luxury w-full tracking-[0.5em] text-center"
                />
                <FieldError id="code-error" message={errors.code} />
                <div className="flex items-center justify-between text-xs">
                  <span className="muted-italic truncate">{t("auth.signup.codeHint")}</span>
                  <button
                    type="button"
                    onClick={form.handleResendCode}
                    disabled={resendIn > 0}
                    className="font-bold text-primary hover:opacity-70 disabled:text-muted-foreground disabled:opacity-100 disabled:cursor-default whitespace-nowrap ml-2"
                  >
                    {resendIn > 0 ? t("auth.signup.resendIn", { seconds: resendIn.toString() }) : t("auth.signup.resend")}
                  </button>
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full btn-luxury"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  <span>{t("auth.common.processing")}</span>
                </div>
              ) : (
                <>
                  {view === "login" && t("auth.login.submit")}
                  {view === "signup" && (otpSent ? t("auth.signup.submit") : t("auth.signup.sendCode"))}
                  {view === "forgot-password" && t("auth.forgotPassword.submit")}
                </>
              )}
            </Button>
          </form>
          )}

          {(view === "login" || view === "signup") && <GoogleSignIn callbackUrl={callbackUrl ?? undefined} />}

          <div className="text-center">
            {view === "login" ? (
              <p className="text-sm muted-italic">
                {t("auth.login.newToBrand")}{"      "}
                <button
                  type="button"
                  onClick={() => setView("signup")}
                  className="text-primary font-sans font-bold not-italic hover:underline"
                >
                  {t("auth.login.createAccount")}
                </button>
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setView("login")}
                className="text-sm text-primary font-bold hover:underline"
              >
                {t("auth.forgotPassword.backToLogin")}
              </button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
