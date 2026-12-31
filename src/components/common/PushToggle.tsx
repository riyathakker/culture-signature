"use client";

import { useEffect, useState } from "react";
import { Bell, BellRing } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/TranslationContext";
import { usePushStore } from "@/store/pushStore";
import { cn } from "@/lib/utils";
import type { PushTopic } from "@/types/push";

interface PushToggleProps {
  topic: Exclude<PushTopic, "product">;
  label: string;
  onLabel: string;
  className?: string;
}

/** Turns one kind of notification on or off for this phone or computer. */
export function PushToggle({ topic, label, onLabel, className }: PushToggleProps) {
  const { t } = useTranslation();
  const { publicKey, topics, load, turnOn, turnOff } = usePushStore();
  const [busy, setBusy] = useState(false);
  const isOn = topics.includes(topic);

  useEffect(() => { load(); }, [load]);

  if (!publicKey) return null;

  const toggle = async () => {
    setBusy(true);
    if (isOn) {
      if (await turnOff(topic)) toast.success(t("push.off"));
      else toast.error(t("push.error"));
    } else {
      const result = await turnOn(topic);
      if (result === "on") toast.success(t("push.on"));
      else if (result === "needs-install") toast.info(t("push.needsInstall"));
      else toast.error(t(result === "blocked" ? "push.blocked" : "push.error"));
    }
    setBusy(false);
  };

  const Icon = isOn ? BellRing : Bell;
  return (
    <Button type="button" variant="outline" onClick={toggle} disabled={busy} aria-pressed={isOn} className={cn("gap-2", isOn && "border-primary text-primary", className)}>
      <Icon className="h-4 w-4" /> {isOn ? onLabel : label}
    </Button>
  );
}
