import { cn } from "@/lib/utils";

interface SectionTitleProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  align?: "left" | "center" | "right";
  size?: "default" | "large";
  middleLine?: boolean;
}

export function SectionTitle({
  title,
  subtitle,
  align = "center",
  size = "default",
  middleLine = false,
  className,
  ...props
}: SectionTitleProps) {
  return (
    <div
      className={cn(
        "flex flex-col space-y-2 mb-6",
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
        <span className="text-luxury text-xs! italic">{subtitle}</span>
      )}
      {middleLine ? (
        <div className="flex items-center gap-4 w-[60%] px-6 sm:px-10">
          <div className="flex-1 h-px bg-primary/30" />
          <h2
            className={cn(
              "font-heading tracking-tight text-foreground whitespace-nowrap",
              {
                "text-2xl md:text-4xl lg:text-5xl": size === "large",
                "text-lg md:text-2xl lg:text-3xl": size === "default",
              }
            )}
          >
            {title}
          </h2>
          <div className="flex-1 h-px bg-primary/30" />
        </div>
      ) : (
        <>
          <h2
            className={cn(
              "font-heading tracking-tight text-foreground",
              {
                "text-2xl md:text-4xl lg:text-5xl": size === "large",
                "text-lg md:text-2xl lg:text-3xl": size === "default",
              }
            )}
          >
            {title}
          </h2>
          <div className="w-12 h-0.5 bg-primary opacity-40 mt-[4px]" />
        </>
      )}
    </div>
  );
}
