"use client";

import { EMAIL_RE, MIN_PASSWORD_LENGTH, OTP_RESEND_COOLDOWN_SECONDS, SERVER_ERROR } from "@/constants/constants";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { useTranslation } from "@/context/TranslationContext";
import { useCountdown } from "@/hooks/useCountdown";
import { ApiError, getErrorMessage } from "@/lib/errors";
import { postJson } from "@/lib/http";
import { trackEvent } from "@/lib/analytics";

export type AuthView = "login" | "signup" | "forgot-password" | "reset-password";
type AuthField = "name" | "email" | "password" | "code" | "confirm" | "token";
type AuthErrors = Partial<Record<AuthField, string>>;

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
  /** Signup worked but the automatic sign-in didn't - send the user to the login form. */
  onAutoLoginFailed: () => void;
  /** The one-time token from the reset email; only used by the "reset-password" view. */
  resetToken?: string | null;
  /** Which surface this form is on, so the reset email links back to the same one. */
  source?: "dialog" | "page";
  /** The password was changed - send the user to the sign-in form. */
  onPasswordReset?: () => void;
}

/**
 * Shared logic for the login/signup/OTP form, used by both the modal and the full page.
 * Problems with a specific field (wrong password, bad code, email already taken…) are
 * returned in `errors` to be shown under that field; connectivity/server failures
 * that aren't about any field are shown as a toast.
 */
export function useAuthForm({ view, onSignedIn, onAutoLoginFailed, resetToken, source = "dialog", onPasswordReset }: UseAuthFormOptions) {
  const { t } = useTranslation();

  const [name, setNameState] = useState("");
  const [email, setEmailState] = useState("");
  const [password, setPasswordState] = useState("");
  const [code, setCodeState] = useState("");
  const [confirm, setConfirmState] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<AuthErrors>({});
  const { seconds: resendIn, start: startResend } = useCountdown();

  // Switching between login/signup/forgot-password starts clean. (Adjusting state
  // during render, React's recommended alternative to an effect for this.)
  const [lastView, setLastView] = useState(view);
  if (lastView !== view) {
    // Never carry a half-typed new password into (or out of) the reset form.
    if (view === "reset-password" || lastView === "reset-password") setPasswordState("");
    setConfirmState("");
    setLastView(view);
    setOtpSent(false);
    setResetSent(false);
    setCodeState("");
    setErrors({});
  }

  const clearError = (field: AuthField) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  const setName = (v: string) => { setNameState(v); clearError("name"); };
  const setPassword = (v: string) => { setPasswordState(v); clearError("password"); clearLoginError(); };
  const setConfirm = (v: string) => { setConfirmState(v); clearError("confirm"); };
  const setCode = (v: string) => { setCodeState(v.replace(/\D/g, "")); clearError("code"); };
  const setEmail = (v: string) => {
    setEmailState(v);
    clearError("email");
    clearLoginError();
    // Editing the email invalidates a code that was sent to the old one.
    if (otpSent) { setOtpSent(false); setCodeState(""); }
    if (resetSent) setResetSent(false);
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
      showRejection(status, data.error || t("common.error"), "email");
      return false;
    }
    startResend(OTP_RESEND_COOLDOWN_SECONDS);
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

  const handleResendReset = async () => {
    if (resendIn > 0) return;
    try {
      const { ok, status, data } = await postJson<{ error?: string }>("/api/auth/forgot-password", { email: email.trim(), source });
      if (!ok) { showRejection(status, data.error || t("common.error")); return; }
      startResend(OTP_RESEND_COOLDOWN_SECONDS);
      toast.success(t("auth.forgotPassword.sentTitle"));
    } catch (error) {
      handleServerFailure(error);
    }
  };

  const validateCommon = (needsPassword: boolean): AuthErrors => {
    const next: AuthErrors = {};
    if (!EMAIL_RE.test(email.trim())) next.email = t("common.invalidEmail");
    if (needsPassword && !password) next.password = t("auth.common.passwordRequired");
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setErrors({});

    if (view === "reset-password") {
      if (!resetToken) { setErrors({ token: t("auth.resetPassword.missingToken") }); return; }
      const problems: AuthErrors = {};
      if (password.length < MIN_PASSWORD_LENGTH) {
        problems.password = t("auth.signup.passwordTooShort", { min: String(MIN_PASSWORD_LENGTH) });
      } else if (password !== confirm) {
        problems.confirm = t("auth.resetPassword.mismatch");
      }
      if (Object.keys(problems).length) { setErrors(problems); return; }

      setIsLoading(true);
      try {
        const { ok, status, data } = await postJson<{ message?: string }>("/api/auth/reset-password", { token: resetToken, password });
        if (!ok) {
          const message = data.message || t("common.error");
          if (status === 429) toast.error(message, { id: "auth-error" });
          else if (status === 400 && fieldForMessage(message) === "password") setErrors({ password: message });
          else setErrors({ token: message });
          return;
        }
        toast.success(t("auth.resetPassword.success"));
        onPasswordReset?.();
      } catch (error) {
        handleServerFailure(error);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (view === "forgot-password") {
      const problems = validateCommon(false);
      if (problems.email) { setErrors(problems); return; }

      setIsLoading(true);
      try {
        const { ok, status, data } = await postJson<{ error?: string }>("/api/auth/forgot-password", { email: email.trim(), source });
        if (!ok) {
          showRejection(status, data.error || t("common.error"), "email");
          return;
        }
        setResetSent(true);
        startResend(OTP_RESEND_COOLDOWN_SECONDS);
      } catch (error) {
        handleServerFailure(error);
      } finally {
        setIsLoading(false);
      }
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
            trackEvent("login_failed");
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
        showRejection(status, data.message || t("common.error"), "code");
        return;
      }

      trackEvent("signup_success");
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
    name, email, password, code, confirm,
    setName, setEmail, setPassword, setCode, setConfirm,
    otpSent, resetSent, isLoading, errors, resendIn,
    handleSubmit, handleResendCode, handleResendReset,
  };
}
