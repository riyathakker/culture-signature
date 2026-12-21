"use client";

import { WAITLIST_LAUNCH_ENDPOINT } from "@/constants/constants";
import { useCallback, useEffect, useState } from "react";
import { Send, Users, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { toast } from "sonner";

import { useTranslation } from "@/context/TranslationContext";
type Stats = { total: number; notified: number; pending: number };

export function WaitlistLaunch() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<Stats | null>(null);
  const [sending, setSending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const res = await fetch(WAITLIST_LAUNCH_ENDPOINT);
      if (res.ok) setStats(await res.json());
    } catch {
      /* stats are non-critical on the overview — stay silent */
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadStats();
  }, [loadStats]);

  const sendLaunch = async () => {
    setConfirmOpen(false);
    setSending(true);
    try {
      const res = await fetch(WAITLIST_LAUNCH_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("admin.waitlist.sendFailed"));
      toast.success(
        t("admin.waitlist.sent", { count: data.sent, subscribers: data.sent === 1 ? t("admin.waitlist.subscriber") : t("admin.waitlist.subscribers") }) +
          (data.failed ? ` ${t("admin.waitlist.someFailed", { count: data.failed })}` : "")
      );
      await loadStats();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("admin.waitlist.sendError"));
    } finally {
      setSending(false);
    }
  };

  const pending = stats?.pending ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-end">
        <h3 className="text-[10px] uppercase tracking-[0.3em] font-bold">{t("admin.waitlist.title")}</h3>
      </div>
      <div className="bg-background border border-border/50 rounded-sm p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div className="flex gap-8">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-2xl font-heading leading-none">{stats?.total ?? 0}</p>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mt-1">{t("admin.waitlist.subscribersLabel")}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-2xl font-heading leading-none">{stats?.notified ?? 0}</p>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mt-1">{t("admin.waitlist.notified")}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-2xl font-heading leading-none">{pending}</p>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mt-1">{t("common.pending")}</p>
            </div>
          </div>
        </div>
        <Button
          onClick={() => setConfirmOpen(true)}
          disabled={sending || pending === 0}
          className="uppercase tracking-widest text-[10px] font-bold shrink-0"
        >
          <Send className="w-4 h-4 mr-2" />
          {sending ? t("admin.waitlist.sending") : `${t("admin.waitlist.sendButton")}${pending ? ` (${pending})` : ""}`}
        </Button>
      </div>

      <ConfirmationDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        onConfirm={sendLaunch}
        title={t("admin.waitlist.confirmTitle")}
        description={t("admin.waitlist.confirmDescription", { count: pending, subscribers: pending === 1 ? t("admin.waitlist.subscriber") : t("admin.waitlist.subscribers") })}
        confirmText={t("admin.waitlist.confirmButton")}
        variant="primary"
        isLoading={sending}
      />
    </div>
  );
}
