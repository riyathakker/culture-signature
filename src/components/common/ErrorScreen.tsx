"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/TranslationContext";

interface ErrorScreenProps {
  error?: Error;
  reset: () => void;
}

export function ErrorScreen({ error, reset }: ErrorScreenProps) {
  const { t } = useTranslation();
  useEffect(() => {
    if (error) console.error(error);
  }, [error]);

  return (
    <div role="alert" className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-lg">{t("errors.loadFailed")}</p>
      <Button onClick={reset}>{t("common.tryAgain")}</Button>
    </div>
  );
}
