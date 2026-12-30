"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/TranslationContext";
import { cn } from "@/lib/utils";
import { DamageReportStatus } from "@/types";

const STATUS_CLASSES: Record<DamageReportStatus, string> = {
  OPEN: "border-amber-500 text-amber-500 bg-amber-500/5",
  APPROVED: "border-green-700 text-green-700 bg-green-700/5",
  REJECTED: "border-destructive text-destructive bg-destructive/5",
};

export function DamageStatusBadge({ status }: { status: DamageReportStatus }) {
  const { t } = useTranslation();
  return (
    <Badge variant="outline" className={cn("text-[9px] font-bold uppercase tracking-widest h-5", STATUS_CLASSES[status])}>
      {t(`damageReport.status.${status}`)}
    </Badge>
  );
}
