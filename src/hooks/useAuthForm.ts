"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { useTranslation } from "@/context/TranslationContext";
import { useCountdown } from "@/hooks/useCountdown";
import { MIN_PASSWORD_LENGTH } from "@/lib/passwordStrength";
import { ApiError, SERVER_ERROR, getErrorMessage } from "@/lib/errors";
import { postJson } from "@/lib/http";

export type AuthView = "login" | "signup" | "forgot-password";
export type AuthField = "name" | "email" | "password" | "code";
export type AuthErrors = Partial<Record<AuthField, string>>;

export const RESEND_COOLDOWN = 30;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Which field a server validation message is about, so it can be shown under that field. */
function fieldForMessage(message: string): AuthField | null {
  const m = message.toLowerCase();
  if (m.includes("code")) return "code";
  if (m.includes("password")) return "password";
  if (m.includes("email") || m.includes("account")) return "email";
  if (m.includes("name")) return "name";
  return null;
}

interface UseAuthFormOptions {
  view: AuthView;
  /** Runs after a successful sign-in (and after signup's automatic sign-in). */
  onSignedIn: () => Promise<void> | void;
  /** Signup worked but the automatic sign-in didn't — send the user to the login form. */
  onAutoLoginFailed: () => void;
}

/**
 * Shared logic for the login/signup/OTP form, used by both the modal and the full page.
 * Problems with a specific field (wrong password, bad code, email already taken…) are
 * returned in `errors` to be shown under that field; connectivity/server failures
 * that aren't about any field are shown as a toast.
 */
export function useAuthForm({ view, onSignedIn, onAutoLoginFailed }: UseAuthFormOptions) {
  const { t } = useTranslation();

  const [name, setNameState] = useState("");
  const [email, setEmailState] = useState("");
  const [password, setPasswordState] = useState("");
  const [code, setCodeState] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<AuthErrors>({});
  const { seconds: resendIn, start: startResend } = useCountdown();

  // Switching between login/signup/forgot-password starts clean. (Adjusting state
  // during render, React's recommended alternative to an effect for this.)
  const [lastView, setLastView] = useState(view);
  if (lastView !== view) {
    setLastView(view);
    setOtpSent(false);
    setCodeState("");
    setErrors({});
  }

  const clearError = (field: AuthField) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  const setName = (v: string) => { setNameState(v); clearError("name"); };
  const setPassword = (v: string) => { setPasswordState(v); clearError("password"); clearLoginError(); };
  const setCode = (v: string) => { setCodeState(v.replace(/\D/g, "")); clearError("code"); };
  const setEmail = (v: string) => {
    setEmailState(v);
    clearError("email");
    clearLoginError();
    // Editing the email invalidates a code that was sent to the old one.
    if (otpSent) { setOtpSent(false); setCodeState(""); }
  };
  // A "wrong email or password" message sits under the password; editing either field dismisses it.
  const clearLoginError = () => setErrors((prev) => (prev.password === t("auth.login.error") ? { ...prev, password: undefined } : prev));

  const handleServerFailure = (error: unknown) => {
    toast.error(getErrorMessage(error, SERVER_ERROR), { id: "auth-error" });
  };

  /** Shows a rejected request under its field when it is about one; otherwise as a toast. */
  const showRejection = (status: number, message: string, fallbackField?: AuthField) => {
    const isFieldProblem = status === 400 || status === 409 || (status === 429 && /new code/i.test(message));
    const field = isFieldProblem ? fieldForMessage(message) ?? fallbackField : undefined;
    if (field) setErrors({ [field]: message });
    else toast.error(message, { id: "auth-error" });
  };

  const requestCode = async (): Promise<boolean> => {
    const { ok, status, data } = await postJson<{ error?: string }>("/api/auth/otp/send", { email: email.trim() });
    if (!ok) {
      showRejection(status, data.error || t("auth.signup.error"), "email");
      return false;
    }
    startResend(RESEND_COOLDOWN);
    return true;
  };

  const handleResendCode = async () => {
    if (resendIn > 0) return;
    try {
      if (await requestCode()) toast.success(t("auth.signup.codeSent"));
    } catch (error) {
      handleServerFailure(error);
    }
  };

  const validateCommon = (needsPassword: boolean): AuthErrors => {
    const next: AuthErrors = {};
    if (!EMAIL_RE.test(email.trim())) next.email = t("auth.common.emailInvalid");
    if (needsPassword && !password) next.password = t("auth.common.passwordRequired");
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setErrors({});

    if (view === "forgot-password") {
      const problems = validateCommon(false);
      // Password reset isn't built yet — say so instead of silently doing nothing.
      setErrors(problems.email ? problems : { email: t("auth.forgotPassword.unavailable") });
      return;
    }

    setIsLoading(true);
    try {
      if (view === "login") {
        const problems = validateCommon(true);
        if (Object.keys(problems).length) { setErrors(problems); return; }

        const result = await signIn("credentials", { email: email.trim(), password, redirect: false });
        if (result?.error) {
          if (result.error === "CredentialsSignin" || result.code === "credentials" || result.status === 401) {
            setErrors({ password: t("auth.login.error") });
          } else {
            toast.error(SERVER_ERROR, { id: "auth-error" });
          }
          return;
        }
        await onSignedIn();
        return;
      }

      // ── signup ──
      if (!otpSent) {
        const problems = validateCommon(true);
        if (!name.trim()) problems.name = t("auth.signup.nameRequired");
        if (password && password.length < MIN_PASSWORD_LENGTH) {
          problems.password = t("auth.signup.passwordTooShort", { min: String(MIN_PASSWORD_LENGTH) });
        }
        if (Object.keys(problems).length) { setErrors(problems); return; }

        if (await requestCode()) {
          setOtpSent(true);
          toast.success(t("auth.signup.codeSent"));
        }
        return;
      }

      if (code.length !== 6) { setErrors({ code: t("auth.signup.codeIncomplete") }); return; }

      const { ok, status, data } = await postJson<{ message?: string }>("/api/auth/signup", {
        name: name.trim(),
        email: email.trim(),
        password,
        code,
      });
      if (!ok) {
        showRejection(status, data.message || t("auth.signup.error"), "code");
        return;
      }

      const loginResult = await signIn("credentials", { email: email.trim(), password, redirect: false });
      if (loginResult?.error) {
        toast.error(t("auth.signup.autoLoginError"), { id: "auth-error" });
        onAutoLoginFailed();
      } else {
        await onSignedIn();
      }
    } catch (error) {
      handleServerFailure(error instanceof ApiError || error instanceof Error ? error : new Error(SERVER_ERROR));
    } finally {
      setIsLoading(false);
    }
  };

  return {
    name, email, password, code,
    setName, setEmail, setPassword, setCode,
    otpSent, isLoading, errors, resendIn,
    handleSubmit, handleResendCode,
  };
}
