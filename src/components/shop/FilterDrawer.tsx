"use client";
import { DEFAULT_PRICE_MAX } from "@/constants/constants";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { FilterSidebar, FilterSidebarProps } from "./FilterSidebar";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/context/TranslationContext";

interface FilterDrawerProps extends FilterSidebarProps {
  filteredCount?: number;
  maxPrice?: number;
}

export function FilterDrawer(props: FilterDrawerProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [mountKey, setMountKey] = useState(0);

  const handleOpenChange = (v: boolean) => {
    if (v) setMountKey((k) => k + 1); // remount FilterSidebar so draft resets to current applied values
    setOpen(v);
  };

  const activeCount =
    (props.activeCategoryIds?.length ?? 0) +
    (props.inStockOnly ? 1 : 0) +
    (props.hasDiscountOnly ? 1 : 0) +
    ((props.priceRange?.[0] ?? 0) > 0 || (props.priceRange?.[1] ?? props.maxPrice ?? DEFAULT_PRICE_MAX) < (props.maxPrice ?? DEFAULT_PRICE_MAX) ? 1 : 0);

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            className="flex items-center gap-2 h-10 px-4 uppercase tracking-widest text-[10px] relative"
          >
            <SlidersHorizontal className="w-4 h-4" /> {t("shop.filter.filter")}
            {activeCount > 0 && (
              <span className={cn(
                "absolute -top-1.5 -right-1.5 bg-primary text-primary-foreground text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center"
              )}>
                {activeCount}
              </span>
            )}
          </Button>
        }
      />
      <SheetContent side="left" className="w-full sm:max-w-xs flex flex-col p-0">
        <SheetHeader className="px-6 py-4  border-b">
          <SheetTitle className="font-heading text-xl">{t("shop.filter.selection")}</SheetTitle>
          
        </SheetHeader>
        <div className="px-6 flex-1 overflow-y-auto">
          <FilterSidebar
            key={mountKey}
            {...props}
            filteredCount={props.filteredCount}
            onApply={() => setOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
