"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "nextjs-toploader/app";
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
import { GoogleSignIn } from "./GoogleSignIn";
import { ResetLinkSent } from "./ResetLinkSent";
import { ResetPasswordForm } from "./ResetPasswordForm";
import { ROUTES } from "@/constants/routes";
import { getSignedInPath } from "@/lib/authRedirect";

interface AuthPageContentProps {
  initialView?: AuthView;
  callbackUrl?: string;
  /** Arrived here because the previous session expired. */
  sessionExpired?: boolean;
  /** Returned here after a failed or cancelled Google sign-in. */
  signInFailed?: boolean;
  /** One-time token from the password-reset email (for the "reset-password" view). */
  resetToken?: string | null;
}

export function AuthPageContent({ initialView = "login", callbackUrl = "/", sessionExpired = false, signInFailed = false, resetToken = null }: AuthPageContentProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { status } = useSession();
  const signedInPath = getSignedInPath(callbackUrl);
  const backHref = signedInPath === ROUTES.CHECKOUT ? ROUTES.SHOPPING_BAG : signedInPath;

  // Covers the Back button and signing in from another tab, which skip the server check.
  useEffect(() => {
    if (status === "authenticated" && !resetToken && !sessionExpired) router.replace(signedInPath);
  }, [status, resetToken, sessionExpired, signedInPath, router]);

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
    onSignedIn: () => router.replace(signedInPath),
    onAutoLoginFailed: () => setView("login"),
  });
  const { name, email, password, code, otpSent, isLoading, errors, resendIn } = form;

  return (
    <div className="flex min-h-dvh [@media(display-mode:standalone)]:h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] [@media(display-mode:standalone)]:min-h-0 [@media(display-mode:standalone)]:overflow-hidden">
      {/* ── Left editorial panel (desktop only) ── */}
      <div className="hidden md:flex md:w-1/2 lg:w-[55%] relative flex-col overflow-hidden bg-gradient-to-br from-[#4a1f19] via-[#7d3a31] to-primary">
        {/* soft glow + faint logo marks, same as the mobile header */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f0b9a5]/25 blur-3xl" />
        <Image
          src="/Logo_new.png"
          alt=""
          width={480}
          height={480}
          className="pointer-events-none absolute -right-28 -top-28 w-[26rem] rotate-12 opacity-[0.06] brightness-0 invert"
        />
        <Image
          src="/Logo_new.png"
          alt=""
          width={480}
          height={480}
          className="pointer-events-none absolute -left-32 top-1/2 w-[22rem] -rotate-12 opacity-[0.05] brightness-0 invert"
        />

        {/* centred logo + brand name */}
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <Link href="/" className="pointer-events-auto flex flex-col items-center">
            <Image src="/Logo_new.png" alt="" width={140} height={140} priority className="h-32 w-32 brightness-0 invert" />
            <span className="mt-4 font-heading text-xl uppercase tracking-[0.3em] text-white">{t("common.brandName")}</span>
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

        {/* Mobile: brand header (no photo) with the form on a rounded card overlapping it */}
        <div className="md:hidden relative shrink-0 h-[14rem] overflow-hidden bg-gradient-to-br from-[#4a1f19] via-[#7d3a31] to-primary">
          <div className="pointer-events-none absolute left-1/2 top-6 h-60 w-60 -translate-x-1/2 rounded-full bg-[#f0b9a5]/30 blur-3xl" />
          <Image
            src="/Logo_new.png"
            alt=""
            width={240}
            height={240}
            className="pointer-events-none absolute -right-16 -top-16 w-60 rotate-12 opacity-[0.07] brightness-0 invert"
          />
          <Image
            src="/Logo_new.png"
            alt=""
            width={240}
            height={240}
            className="pointer-events-none absolute -left-20 top-16 w-52 -rotate-12 opacity-[0.06] brightness-0 invert"
          />

          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 pt-4">
            <Link href={backHref} aria-label={t("common.back")} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/90 backdrop-blur-sm transition-colors hover:bg-white/20">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div className="w-9" />
          </div>

          <div className="absolute inset-x-0 top-8 z-10 flex flex-col items-center">
            <Image src="/Logo_new.png" alt="" width={96} height={96} priority className="h-[5.5rem] w-[5.5rem] brightness-0 invert" />
            <p className="mt-2 font-heading text-base uppercase tracking-[0.3em] text-white">{t("common.brandName")}</p>
          </div>
        </div>

        {/* Desktop: back link */}
        <div className="hidden md:flex items-center justify-between px-10 pt-10">
          <Link
            href={backHref}
            className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors font-bold py-2.5 -my-2.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t("common.back")}
          </Link>
        </div>

        {/* Form content */}
        <div className="flex-1 flex items-start md:items-center justify-center px-6 pb-10 pt-8 md:py-10 md:px-14 max-md:relative max-md:z-20 max-md:-mt-10 max-md:rounded-t-[2.5rem] max-md:bg-background">
          <div className="w-full max-w-sm space-y-8">

            {/* Heading */}
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-[0.3em] text-primary font-bold">
                {view === "login" && t("auth.login.eyebrow")}
                {view === "signup" && t("auth.signup.eyebrow")}
                {view === "forgot-password" && t("auth.forgotPassword.eyebrow")}
                {view === "reset-password" && t("auth.forgotPassword.eyebrow")}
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
            {(sessionExpired || signInFailed) && view === "login" && (
              <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                {signInFailed ? t("auth.common.signInFailed") : t("auth.common.sessionExpired")}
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

            {(view === "login" || view === "signup") && <GoogleSignIn callbackUrl={signedInPath} />}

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
