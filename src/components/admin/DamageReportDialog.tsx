"use client";

import { useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { DamageStatusBadge } from "@/components/common/DamageStatusBadge";
import { useTranslation } from "@/context/TranslationContext";
import { getErrorMessage } from "@/lib/errors";
import { optimizeImage } from "@/lib/imageUrl";
import { useDamageReportStore } from "@/store/damageReportStore";
import { AdminDamageReport, DamageReportStatus } from "@/types";

interface DamageReportDialogProps {
  report: AdminDamageReport;
  onClose: () => void;
}

export function DamageReportDialog({ report, onClose }: DamageReportDialogProps) {
  const { t } = useTranslation();
  const updateReport = useDamageReportStore((s) => s.updateReport);
  const [isSaving, setIsSaving] = useState(false);
  const [confirming, setConfirming] = useState<DamageReportStatus | null>(null);

  const save = async (status: DamageReportStatus) => {
    setIsSaving(true);
    try {
      await updateReport(report.id, status);
      toast.success(t("admin.damageReports.updated"));
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, t("admin.damageReports.updateError")));
      setIsSaving(false);
    }
  };

  const resolve = (status: DamageReportStatus) => (report.images.length ? setConfirming(status) : save(status));

  const details = [
    { label: t("common.customer"), value: report.user.name || t("common.anonymous") },
    { label: t("admin.damageReports.contact"), value: [report.user.email, report.user.mobileNo].filter(Boolean).join(", ") || "-" },
    { label: t("common.orderId"), value: `#${report.orderId.slice(-8).toUpperCase()}` },
    {
      label: t("admin.damageReports.delivered"),
      value: report.order.deliveredAt ? format(new Date(report.order.deliveredAt), "d MMM yyyy, h:mm a") : "-",
    },
    { label: t("admin.damageReports.reported"), value: format(new Date(report.createdAt), "d MMM yyyy, h:mm a") },
  ];

  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto bg-background">
        <DialogHeader>
          <DialogTitle className="text-xl pr-8">{report.product.name}</DialogTitle>
          <DialogDescription>{t("admin.damageReports.dialogDescription")}</DialogDescription>
          <DamageStatusBadge status={report.status} />
        </DialogHeader>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {details.map((d) => (
            <div key={d.label} className="min-w-0">
              <dt className="text-xs text-muted-foreground">{d.label}</dt>
              <dd className="text-sm break-words">{d.value}</dd>
            </div>
          ))}
        </dl>

        <p className="text-sm whitespace-pre-wrap break-words bg-secondary/20 rounded-sm p-3">{report.description}</p>

        {report.images.length === 0 && (
          <p className="text-xs text-muted-foreground">{t("admin.damageReports.photosDeleted")}</p>
        )}
        <div className="grid grid-cols-4 gap-2 empty:hidden">
          {report.images.map((src, i) => (
            <a key={src} href={optimizeImage(src)} target="_blank" rel="noopener noreferrer" className="aspect-square rounded-sm overflow-hidden bg-secondary/30">
              <img
                src={optimizeImage(src, 240)}
                alt={t("admin.damageReports.photoAlt", { number: i + 1 })}
                className="w-full h-full object-cover"
              />
            </a>
          ))}
        </div>

        {report.flags.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">{t("admin.damageReports.flagsHint")}</p>
            <div className="flex flex-wrap gap-2">
              {report.flags.map((flag) => (
                <Badge key={flag} variant="outline">{t(`admin.damageReports.flags.${flag}`)}</Badge>
              ))}
            </div>
          </div>
        )}

        {report.status === "APPROVED" && <p className="text-sm">{t("admin.damageReports.dispatchNote")}</p>}

        <div className="flex flex-wrap justify-end gap-2">
          {report.status === "OPEN" ? (
            <>
              <Button variant="destructive" disabled={isSaving} onClick={() => resolve("REJECTED")}>
                {t("admin.damageReports.reject")}
              </Button>
              <Button disabled={isSaving} onClick={() => resolve("APPROVED")}>
                {t("admin.damageReports.approve")}
              </Button>
            </>
          ) : (
            <>
              {report.images.length > 0 && (
                <Button variant="destructive" disabled={isSaving} onClick={() => save(report.status)}>
                  {t("admin.damageReports.deletePhotos")}
                </Button>
              )}
              <Button variant="outline" disabled={isSaving} onClick={() => save("OPEN")}>
                {t("admin.damageReports.reopen")}
              </Button>
            </>
          )}
        </div>

        <ConfirmationDialog
          open={!!confirming}
          onOpenChange={(open) => !open && setConfirming(null)}
          onConfirm={() => confirming && save(confirming)}
          title={t(confirming === "APPROVED" ? "admin.damageReports.approve" : "admin.damageReports.reject")}
          description={t("admin.damageReports.resolveDescription")}
          confirmText={t(confirming === "APPROVED" ? "admin.damageReports.approve" : "admin.damageReports.reject")}
          variant={confirming === "APPROVED" ? "primary" : "destructive"}
        />
      </DialogContent>
    </Dialog>
  );
}
