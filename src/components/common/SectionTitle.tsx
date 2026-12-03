import { cn } from "@/lib/utils";

interface SectionTitleProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  align?: "left" | "center" | "right";
  middleLine?: boolean;
  percentage?: number
  showUnderline?: boolean;
}

export function SectionTitle({
  title,
  subtitle,
  align = "center",
  middleLine = false,
  percentage = 70,
  showUnderline = true,
  className,
  ...props
}: SectionTitleProps) {
  return (
    <div
      className={cn(
        "flex flex-col space-y-1 mb-6",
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
      {middleLine ? (
        <div
          className="flex items-center gap-4 px-6 sm:px-10"
          style={{ minWidth: `${percentage}%`, maxWidth: "100%" }}
        >
          <div className="flex-1 min-w-4 h-px bg-primary/30" />
          <h2
            className="font-heading tracking-tight text-foreground whitespace-nowrap text-lg md:text-xl lg:text-2xl"
          >
            {title}
          </h2>
          <div className="flex-1 min-w-4 h-px bg-primary/30" />
        </div>
      ) : (
        <>
          <h2
            className="font-heading tracking-tight text-foreground whitespace-nowrap text-lg md:text-xl lg:text-2xl"
          >
            {title}
          </h2>
          {showUnderline && (
            <div className="w-12 h-0.5 bg-primary opacity-40 mt-[4px]" />
          )}
        </>
      )}
    </div>
  );
}
