import { cn } from "@/lib/utils";

interface PageTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function PageTitle({ children, className }: PageTitleProps) {
  return <h1 className={cn("text-3xl font-heading text-foreground mb-2", className)}>{children}</h1>;
}
