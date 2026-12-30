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
        {/* reducedMotion="user" makes every framer-motion animation respect the
            viewer's OS "reduce motion" setting automatically. */}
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
