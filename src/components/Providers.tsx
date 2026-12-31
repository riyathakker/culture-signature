"use client";

import { SessionProvider } from "next-auth/react";
import type { Session } from "next-auth";
import { Toaster } from "sonner";
import { TranslationProvider } from "@/context/TranslationContext";
import { Suspense } from "react";
import { MotionConfig } from "framer-motion";
import { NetworkStatus } from "@/components/NetworkStatus";

export function Providers({ children, session }: { children: React.ReactNode; session: Session | null }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
    <SessionProvider session={session} refetchOnWindowFocus={false}>
      <TranslationProvider>
        {/* Respects the device's "reduce motion" setting. */}
        <MotionConfig reducedMotion="user">
          {children}
          <Toaster position="top-right" richColors closeButton />
          <NetworkStatus />
        </MotionConfig>
      </TranslationProvider>
    </SessionProvider>
    </Suspense>
  );
}
