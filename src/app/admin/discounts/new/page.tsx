"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Tag,
  Percent,
  IndianRupee,
  Calendar,
  Users,
  Activity
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import Link from "next/link";
import { cn } from "@/lib/utils";

import { useTranslation } from "@/context/TranslationContext";
export default function NewDiscountPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    code: "",
    type: "PERCENTAGE",
    value: "",
    usageLimit: "",
    expiryDate: "",
    status: "ACTIVE",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/admin/discounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          value: parseFloat(formData.value),
          usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null,
          expiryDate: formData.expiryDate ? new Date(formData.expiryDate).toISOString() : null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || t("admin.discounts.new.createFailed"));
      }

      toast.success(t("admin.discounts.dialog.messages.createSuccess"));
      router.push("/admin/discounts");
      router.refresh();
    } catch {
      toast.error(t("admin.discounts.new.createError"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/discounts" className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "rounded-full hover:bg-secondary/50")}>
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="space-y-1">
            <h1 className="text-3xl font-heading tracking-tight">{t("admin.discounts.new.title")}</h1>
            <p className="muted-italic text-sm">{t("admin.discounts.new.subtitle")}</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          {/* General Information */}
          <div className="bg-background border border-border/50 p-8 rounded-sm space-y-6">
            <div className="flex items-center gap-2 border-b border-border/30 pb-4">
              <Tag className="w-4 h-4 text-primary" />
              <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold">{t("admin.discounts.new.offerDetails")}</h3>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div className="space-y-2">
                <Label className="text-spaced-bold">{t("admin.discounts.dialog.labels.code")}</Label>
                <Input
                  placeholder={t("admin.discounts.dialog.placeholders.code")}
                  className="h-12 rounded-none border-border/50 font-mono tracking-wider uppercase"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  required
                />
                <p className="text-[10px] text-muted-foreground italic">{t("admin.discounts.new.codeHint")}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-spaced-bold">{t("admin.discounts.new.discountType")}</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(val) => val && setFormData({ ...formData, type: val })}
                  >
                    <SelectTrigger className="h-12 rounded-none border-border/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PERCENTAGE">
                        <div className="flex items-center gap-2">
                          <Percent className="w-3 h-3" /> {t("admin.discounts.types.percentage")}
                        </div>
                      </SelectItem>
                      <SelectItem value="FIXED">
                        <div className="flex items-center gap-2">
                          <IndianRupee className="w-3 h-3" /> {t("admin.discounts.types.fixed")}
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-spaced-bold">{t("common.value")}</Label>
                  <Input
                    type="number"
                    placeholder={formData.type === "PERCENTAGE" ? "20" : "500"}
                    className="h-12 rounded-none border-border/50"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Limits & Expiry */}
          <div className="bg-background border border-border/50 p-8 rounded-sm space-y-6">
            <div className="flex items-center gap-2 border-b border-border/30 pb-4">
              <Calendar className="w-4 h-4 text-primary" />
              <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold">{t("admin.discounts.new.validityScope")}</h3>
            </div>

            <div className="grid-split">
              <div className="space-y-2">
                <Label className="text-spaced-bold">{t("admin.discounts.dialog.labels.usageLimit")}</Label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder={t("admin.discounts.dialog.placeholders.usageLimit")}
                    className="h-12 pl-10 rounded-none border-border/50"
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-spaced-bold">{t("admin.discounts.dialog.labels.expiryDate")}</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="date"
                    className="h-12 pl-10 rounded-none border-border/50"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-background border border-border/50 p-8 rounded-sm space-y-6">
            <div className="flex items-center gap-2 border-b border-border/30 pb-4">
              <Activity className="w-4 h-4 text-primary" />
              <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold">{t("admin.discounts.new.publishing")}</h3>
            </div>

            <div className="space-y-2">
              <Label className="text-spaced-bold">{t("admin.discounts.new.initialStatus")}</Label>
              <Select
                value={formData.status}
                onValueChange={(val) => val && setFormData({ ...formData, status: val })}
              >
                <SelectTrigger className="h-12 rounded-none border-border/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">{t("common.active")}</SelectItem>
                  <SelectItem value="SCHEDULED">{t("admin.discounts.new.scheduled")}</SelectItem>
                  <SelectItem value="EXPIRED">{t("admin.discounts.filters.expired")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="pt-4 space-y-3">
              <Button
                type="submit"
                className="w-full h-12 uppercase tracking-[0.2em] text-[10px] font-bold"
                disabled={isLoading}
              >
                {isLoading ? t("admin.discounts.new.creating") : t("admin.discounts.new.createOffer")}
                <Save className="w-4 h-4 ml-2" />
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full h-12 uppercase tracking-[0.2em] text-[10px] font-bold border-border/50"
                onClick={() => router.push("/admin/discounts")}
              >
                {t("common.cancel")}
              </Button>
            </div>
          </div>

          <div className="p-6 bg-secondary/20 border border-border/30 rounded-sm italic text-[11px] text-muted-foreground font-serif">
            {t("admin.discounts.new.note")}
          </div>
        </div>
      </form>
    </div>
  );
}
