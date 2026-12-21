"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AuthPageContent } from "@/components/auth/AuthPageContent";

function LoginContent() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const view = searchParams.get("view") as "login" | "signup" | "forgot-password" | null;

  const sessionExpired = searchParams.get("expired") === "1";

  return <AuthPageContent initialView={view || "login"} callbackUrl={callbackUrl} sessionExpired={sessionExpired} />;
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}
