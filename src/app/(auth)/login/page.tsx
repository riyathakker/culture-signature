"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AuthPageContent } from "@/components/auth/AuthPageContent";
import type { AuthView } from "@/hooks/useAuthForm";

function LoginContent() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const view = searchParams.get("view") as AuthView | null;
  const resetToken = searchParams.get("token");

  const sessionExpired = searchParams.get("expired") === "1";
  const signInFailed = searchParams.has("error");

  return <AuthPageContent initialView={view || "login"} callbackUrl={callbackUrl} sessionExpired={sessionExpired} signInFailed={signInFailed} resetToken={resetToken} />;
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}
