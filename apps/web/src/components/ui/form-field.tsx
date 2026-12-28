import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  id: string;
  label: string;
  children: ReactNode;
  error?: string | undefined;
  hint?: string | undefined;
  /** Small note beside the label, such as "optional". */
  note?: string | undefined;
  className?: string;
}

export function FormField({ id, label, children, error, hint, note, className }: FormFieldProps) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={cn("grid content-start gap-2", className)}>
      <Label id={`${id}-label`} htmlFor={id}>
        {label}
        {note ? <span className="font-normal text-muted-foreground"> ({note})</span> : null}
      </Label>
      <div data-describedby={describedBy}>{children}</div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs leading-5 text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
