import type { LucideIcon } from "lucide-react";
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

interface ProductAccordionItemProps {
  value: string;
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
}

export function ProductAccordionItem({ value, title, icon: Icon, children }: ProductAccordionItemProps) {
  return (
    <AccordionItem value={value}>
      <AccordionTrigger className="cursor-pointer items-center gap-2 py-3 font-heading text-lg font-normal hover:text-primary hover:no-underline">
        <Icon className="h-5 w-5 shrink-0 text-primary" />
        {title}
      </AccordionTrigger>
      {/* Side padding keeps focus rings from being cut off. */}
      <AccordionContent className="px-1 pb-4">{children}</AccordionContent>
    </AccordionItem>
  );
}
