"use client";

import { PWA_DISMISS_KEY, PWA_DISMISS_TTL_MS } from "@/constants/constants";
import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useTranslation } from "@/context/TranslationContext";

export function PWAInstallPrompt() {
  const { t } = useTranslation();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [manualHint, setManualHint] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [backToTopVisible, setBackToTopVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
      // Same threshold as BackToTop, which takes this corner over.
      setBackToTopVisible(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    // Already installed as PWA - hide
    if (
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone
    ) {
      return;
    }

    const dismissed = localStorage.getItem(PWA_DISMISS_KEY);
    if (dismissed && Date.now() - Number(dismissed) < PWA_DISMISS_TTL_MS) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };

    // iOS and Firefox Android never fire beforeinstallprompt, so show manual steps after a short delay.
    const ua = navigator.userAgent;
    const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isFirefoxAndroid = /Android/.test(ua) && /Firefox/.test(ua);
    const timer =
      isIOS || isFirefoxAndroid
        ? window.setTimeout(() => {
            setManualHint(t(isIOS ? "pwa.iosInstructions" : "pwa.firefoxInstructions"));
            setVisible(true);
          }, 1500)
        : undefined;

    window.addEventListener("beforeinstallprompt", handler);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", handler);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showing = visible && Boolean(deferredPrompt || manualHint) && !backToTopVisible;

  if (!showing) return null;

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setVisible(false);
  };

  const handleDismiss = () => {
    setVisible(false);
    localStorage.setItem(PWA_DISMISS_KEY, String(Date.now()));
  };

  return (
    <div className="fixed bottom-4 right-3 z-[100] w-1/2 min-w-56 md:right-5 md:w-auto md:max-w-xs animate-in slide-in-from-bottom-4 duration-500">
      <div
        className={cn(
          "border border-border/60 rounded-sm shadow-xl shadow-black/15 p-2.5 flex items-center gap-2.5 transition-colors duration-300",
          scrolled ? "bg-background/70 backdrop-blur-md" : "bg-background"
        )}
      >
        <div className="w-8 h-8 bg-primary/10 rounded-sm flex items-center justify-center shrink-0">
          <Download className="w-4 h-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider">{t("pwa.installTitle")}</p>
          <p className="text-[9px] text-muted-foreground leading-snug">
            {deferredPrompt ? t("pwa.installDescription") : manualHint}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {deferredPrompt && (
            <Button
              onClick={handleInstall}
              size="sm"
              className="h-7 px-2.5 text-[9px] uppercase tracking-widest"
            >
              {t("common.install")}
            </Button>
          )}
          <button
            onClick={handleDismiss}
            className="text-muted-foreground hover:text-foreground transition-colors p-1"
            aria-label={t("common.dismiss")}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
