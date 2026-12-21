import { cn } from "@/lib/utils";

/** Inline validation/server error shown directly under the field it belongs to. */
export function FieldError({ id, message, className }: { id: string; message?: string; className?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className={cn("text-xs font-medium text-destructive leading-snug", className)}>
      {message}
    </p>
  );
}
