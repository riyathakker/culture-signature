"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Loader2, Save } from "lucide-react";
import { useDiscountStore } from "@/store/discountStore";
import { useTranslation } from "@/context/TranslationContext";

interface DiscountFormValues {
  code: string;
  type: "PERCENTAGE" | "FIXED";
  value: number;
  usageLimit?: number | null;
  expiryDate?: string | null;
  status: "ACTIVE" | "SCHEDULED" | "EXPIRED";
}

interface DiscountDialogProps {
  discount?: any;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function DiscountDialog({ discount, trigger, open: externalOpen, onOpenChange: setExternalOpen }: DiscountDialogProps) {
  const { t } = useTranslation();
  const { createDiscount, updateDiscountById } = useDiscountStore();
  const [internalOpen, setInternalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const isControlled = externalOpen !== undefined;
  const open = isControlled ? externalOpen : internalOpen;
  const setOpen = isControlled ? setExternalOpen : setInternalOpen;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
  } = useForm<DiscountFormValues>({
    defaultValues: {
      code: "",
      type: "PERCENTAGE",
      value: 0,
      usageLimit: null,
      expiryDate: "",
    },
  });

  // Reset form when discount changes
  useEffect(() => {
    if (discount) {
      reset({
        ...discount,
        expiryDate: discount.expiryDate ? new Date(discount.expiryDate).toISOString().split('T')[0] : ""
      });
    } else {
      reset({
        code: "",
        type: "PERCENTAGE",
        value: 0,
        usageLimit: null,
        expiryDate: "",
      });
    }
  }, [discount, reset]);

  const discountType = watch("type");

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      const payload = {
        ...data,
        value: parseFloat(data.value),
        usageLimit: data.usageLimit ? parseInt(data.usageLimit) : null,
        expiryDate: data.expiryDate ? new Date(data.expiryDate).toISOString() : null,
      };

      if (discount) {
        await updateDiscountById(discount.id, payload);
      } else {
        await createDiscount(payload);
      }

      toast.success(discount ? t("admin.discounts.dialog.messages.updateSuccess") : t("admin.discounts.dialog.messages.createSuccess"));
      setOpen?.(false);
      if (!discount) reset();
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || t("common.error"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        {trigger ? (
          <DialogTrigger>{trigger}</DialogTrigger>
        ) : !isControlled ? (
          <DialogTrigger>
            <Button className="uppercase tracking-[0.2em] text-[10px] font-bold h-12 px-8 shadow-xl shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" /> {t("admin.discounts.newOffer")}
            </Button>
          </DialogTrigger>
        ) : null}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px] bg-background border-none">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl tracking-tight">
            {discount ? t("admin.discounts.dialog.titleEdit") : t("admin.discounts.dialog.titleCreate")}
          </DialogTitle>
          <p className="muted-italic text-sm">
            {discount ? t("admin.discounts.dialog.descEdit") : t("admin.discounts.dialog.descCreate")}
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4 max-h-[70vh] overflow-y-auto px-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <Label className="text-spaced-bold opacity-60">{t("admin.discounts.dialog.labels.code")}</Label>
              <Input
                placeholder={t("admin.discounts.dialog.placeholders.code")}
                {...register("code", { required: t("admin.discounts.dialog.validation.codeRequired") })}
                className="h-12 border-border/50 font-mono tracking-wider uppercase"
                onChange={(e) => setValue("code", e.target.value.toUpperCase())}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-spaced-bold opacity-60">{t("common.type")}</Label>
              <Select
                value={discountType}
                onValueChange={(val: any) => setValue("type", val)}
              >
                <SelectTrigger className="h-12 border-border/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PERCENTAGE">{t("admin.discounts.types.percentage")}</SelectItem>
                  <SelectItem value="FIXED">{t("admin.discounts.types.fixed")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-spaced-bold opacity-60">{t("common.value")}</Label>
              <Input
                type="number"
                placeholder="0"
                {...register("value", { required: t("admin.discounts.dialog.validation.valueRequired") })}
                className="h-12 border-border/50"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-spaced-bold opacity-60">{t("admin.discounts.dialog.labels.usageLimit")}</Label>
              <Input
                type="number"
                placeholder={t("admin.discounts.dialog.placeholders.usageLimit")}
                {...register("usageLimit")}
                className="h-12 border-border/50"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-spaced-bold opacity-60">{t("admin.discounts.dialog.labels.expiryDate")}</Label>
              <Input
                type="date"
                {...register("expiryDate")}
                className="h-12 border-border/50"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-14 uppercase tracking-[0.2em] text-[10px] font-bold mt-4"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            {discount ? t("admin.discounts.dialog.buttons.edit") : t("admin.discounts.dialog.buttons.create")}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
