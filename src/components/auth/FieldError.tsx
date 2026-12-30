/** Inline validation/server error shown directly under the field it belongs to. */
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-xs font-medium text-destructive leading-snug">
      {message}
    </p>
  );
}
