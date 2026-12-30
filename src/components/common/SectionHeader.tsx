import { cn } from "@/lib/utils";

interface SectionHeaderProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
}

export function SectionHeader({ children, className, ...props }: SectionHeaderProps) {
  return (
    <h3 
      className={cn(
        "text-luxury font-sans mb-4 md:mb-6",
        className
      )} 
      {...props}
    >
      {children}
    </h3>
  );
}
