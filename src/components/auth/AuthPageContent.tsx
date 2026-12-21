"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, User, Mail, Lock, ArrowLeft } from "lucide-react";
import { useTranslation } from "@/context/TranslationContext";
import Link from "next/link";
import Image from "next/image";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { useAuthForm, type AuthView } from "@/hooks/useAuthForm";
import { FieldError } from "./FieldError";
import { ResetLinkSent } from "./ResetLinkSent";
import { ResetPasswordForm } from "./ResetPasswordForm";
import { ROUTES } from "@/constants/routes";

interface AuthPageContentProps {
  initialView?: AuthView;
  callbackUrl?: string;
  /** Arrived here because the previous session expired. */
  sessionExpired?: boolean;
  /** One-time token from the password-reset email (for the "reset-password" view). */
  resetToken?: string | null;
}

export function AuthPageContent({ initialView = "login", callbackUrl = "/", sessionExpired = false, resetToken = null }: AuthPageContentProps) {
  const { t } = useTranslation();
  const router = useRouter();

  const [view, setView] = useState<AuthView>(initialView);
  const [showPassword, setShowPassword] = useState(false);

  const form = useAuthForm({
    view,
    resetToken,
    source: "page",
    onPasswordReset: () => {
      setView("login");
      router.replace(ROUTES.AUTH.LOGIN); // drop the used token from the URL
    },
    onSignedIn: () => router.push(callbackUrl),
    onAutoLoginFailed: () => setView("login"),
  });
  const { name, email, password, code, otpSent, isLoading, errors, resendIn } = form;

  return (
    <div className="flex min-h-dvh [@media(display-mode:standalone)]:h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] [@media(display-mode:standalone)]:min-h-0 [@media(display-mode:standalone)]:overflow-hidden">
      {/* ── Left editorial panel (desktop only) ── */}
      <div className="hidden md:flex md:w-1/2 lg:w-[55%] relative flex-col bg-gradient-to-br from-[#160806] via-primary to-[#c4705a]">
        {/* top logo */}
        <div className="relative z-10 p-10">
          <Link href="/">
            <Image src="/Logo_new.png" alt={t("common.brandName")} width={60} height={60} className="brightness-0 invert" />
          </Link>
        </div>

        {/* bottom editorial copy */}
        <div className="relative z-10 mt-auto p-10 pb-14 space-y-4">
          <div className="w-8 h-px bg-white/40" />
          <p className="font-heading italic text-white/90 text-3xl lg:text-4xl leading-snug">
            {view === "signup"
              ? t("auth.signup.editorial")
              : t("auth.login.editorial")}
          </p>
          <p className="text-white/50 text-sm tracking-widest uppercase font-sans">
            {t("auth.common.brandTagline")}
          </p>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex flex-col bg-background relative overflow-y-auto">

        {/* Mobile: branded header */}
        <div className="md:hidden relative h-36 overflow-hidden shrink-0 bg-gradient-to-br from-[#160806] via-primary to-[#c4705a]">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/70" />
          <div className="absolute inset-0 flex flex-col justify-between p-6 pb-0">
            <div className="flex items-center justify-between">
              <Link href="/" className="flex items-center justify-center w-8 h-8 -m-1.5 text-white/80 hover:text-white transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <Image src="/Logo_new.png" alt={t("common.brandName")} width={80} height={80} className="brightness-0 invert" />
              <div className="w-5" />
            </div>
          </div>
        </div>

        {/* Desktop: back link */}
        <div className="hidden md:flex items-center justify-between px-10 pt-10">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors font-bold py-2.5 -my-2.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t("common.back")}
          </Link>
        </div>

        {/* Form content */}
        <div className="flex-1 flex items-center justify-center px-6 py-10 md:px-14">
          <div className="w-full max-w-sm space-y-8">

            {/* Heading */}
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-[0.3em] text-primary font-bold">
                {view === "login" && t("auth.login.eyebrow")}
                {view === "signup" && t("auth.signup.eyebrow")}
                {view === "forgot-password" && t("auth.forgotPassword.eyebrow")}
                {view === "reset-password" && t("auth.resetPassword.eyebrow")}
              </p>
              <h1 className="font-heading text-3xl text-foreground leading-tight">
                {view === "login" && t("auth.login.title")}
                {view === "signup" && t("auth.signup.title")}
                {view === "forgot-password" && t("auth.forgotPassword.title")}
                {view === "reset-password" && t("auth.resetPassword.title")}
              </h1>
              <p className="text-sm text-muted-foreground font-serif italic">
                {view === "login" && t("auth.login.description")}
                {view === "signup" && t("auth.signup.description")}
                {view === "forgot-password" && t("auth.forgotPassword.description")}
                {view === "reset-password" && t("auth.resetPassword.description")}
              </p>
            </div>

            {/* Form */}
            {sessionExpired && view === "login" && (
              <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                {t("auth.common.sessionExpired")}
              </div>
            )}

            {view === "reset-password" ? (
              <ResetPasswordForm form={form} onRequestNewLink={() => setView("forgot-password")} />
            ) : view === "forgot-password" && form.resetSent ? (
              <ResetLinkSent email={email.trim()} resendIn={resendIn} onResend={form.handleResendReset} />
            ) : (
            <form onSubmit={form.handleSubmit} noValidate className="space-y-5 mb-[12px]">
              {view === "signup" && (
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="label-luxury">
                    {t("common.fullName")}
                  </Label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/60" />
                    <Input
                      id="name"
                      placeholder={t("auth.signup.fullNamePlaceholder")}
                      value={name}
                      onChange={(e) => form.setName(e.target.value)}
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? "name-error" : undefined}
                      className="pl-11 input-luxury"
                    />
                  </div>
                  <FieldError id="name-error" message={errors.name} />
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email" className="label-luxury">
                  {t("auth.common.email")}
                </Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/60" />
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
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <Label htmlFor="password" className="label-luxury">
                      {t("auth.common.password")}
                    </Label>
                    {view === "login" && (
                      <button
                        type="button"
                        onClick={() => setView("forgot-password")}
                        className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground hover:text-primary transition-colors py-2.5 -my-2.5"
                      >
                        {t("auth.login.forgotPassword")}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/60" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder={t("auth.common.passwordPlaceholder")}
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
                      aria-label={showPassword ? t("auth.common.hidePassword") : t("auth.common.showPassword")}
                      className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center justify-center w-8 h-8 text-muted-foreground/60 hover:text-primary transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <FieldError id="password-error" message={errors.password} />
                  {view === "signup" && password.length > 0 && <PasswordStrength password={password} />}
                </div>
              )}

              {view === "signup" && otpSent && (
                <div className="space-y-1.5">
                  <Label htmlFor="code" className="label-luxury">
                    {t("auth.signup.codeLabel")}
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
                    <span className="text-muted-foreground font-serif italic truncate">
                      {t("auth.signup.codeHint")}
                    </span>
                    <button
                      type="button"
                      onClick={form.handleResendCode}
                      disabled={resendIn > 0}
                      className="font-bold text-primary hover:opacity-70 disabled:text-muted-foreground disabled:cursor-default whitespace-nowrap ml-2"
                    >
                      {resendIn > 0 ? t("auth.signup.resendIn", { seconds: resendIn.toString() }) : t("auth.signup.resend")}
                    </button>
                  </div>
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full btn-luxury mt-2"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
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

            {/* Toggle login / signup */}
            <div className="text-center">
              {view === "login" ? (
                <p className="text-sm text-muted-foreground font-serif italic">
                  {t("auth.login.newToBrand")}{"     "}
                  <button
                    type="button"
                    onClick={() => setView("signup")}
                    className="not-italic font-sans font-bold text-primary hover:underline underline-offset-4 py-2.5 -my-2.5"
                  >
                    {t("auth.login.createAccount")}
                  </button>
                </p>
              ) : (
                <p className="text-sm text-muted-foreground font-serif italic">
                  <button
                    type="button"
                    onClick={() => setView("login")}
                    className="not-italic font-sans font-bold text-primary hover:underline underline-offset-4 py-2.5 -my-2.5"
                  >
                    {t("auth.forgotPassword.backToLogin")}
                  </button>
                </p>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
