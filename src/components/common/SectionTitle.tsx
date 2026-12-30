import { cn } from "@/lib/utils";

interface SectionTitleProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  align?: "left" | "center" | "right";
  showUnderline?: boolean;
}

export function SectionTitle({
  title,
  subtitle,
  align = "center",
  showUnderline = true,
  className,
  ...props
}: SectionTitleProps) {
  return (
    <div
      className={cn(
        "flex flex-col space-y-1 mb-4",
        {
          "items-start text-left": align === "left",
          "items-center text-center": align === "center",
          "items-end text-right": align === "right",
        },
        className
      )}
      {...props}
    >
      {subtitle && (
        <span className="text-luxury text-xs!">{subtitle}</span>
      )}
      <h2
        className="font-heading tracking-tight text-foreground whitespace-nowrap text-lg md:text-xl lg:text-2xl"
      >
        {title}
      </h2>
      {showUnderline && (
        <div className="w-12 h-0.5 bg-primary opacity-40 mt-[4px]" />
      )}
    </div>
  );
}
