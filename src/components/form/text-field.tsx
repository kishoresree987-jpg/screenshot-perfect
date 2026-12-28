import { CircleAlert, type LucideIcon } from "lucide-react";
import { forwardRef, type ComponentProps, type ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface TextFieldProps extends Omit<ComponentProps<"input">, "id"> {
  id: string;
  label: string;
  icon?: LucideIcon;
  error?: string | undefined;
  /** Rendered on the label row, e.g. a "Forgot password?" link. */
  labelAction?: ReactNode;
  /** Rendered inside the field on the right, e.g. a show/hide button. */
  trailing?: ReactNode;
}

/** Labelled text input with icon, trailing control and inline validation message. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ id, label, icon: Icon, error, labelAction, trailing, className, ...inputProps }, ref) => {
    const errorId = `${id}-error`;
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor={id} className="text-sm font-medium text-foreground">
            {label}
          </Label>
          {labelAction}
        </div>
        <div className="relative">
          {Icon ? (
            <Icon
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-subtle"
              aria-hidden="true"
            />
          ) : null}
          <Input
            ref={ref}
            id={id}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              "h-12 rounded-lg border-input bg-card text-[15px] shadow-none transition-[border-color,box-shadow] placeholder:text-subtle hover:border-primary/40 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 md:text-[15px]",
              Icon ? "pl-11" : "pl-4",
              trailing ? "pr-12" : "pr-4",
              error &&
                "border-destructive hover:border-destructive focus-visible:border-destructive focus-visible:ring-destructive/15",
              className,
            )}
            {...inputProps}
          />
          {trailing ? (
            <div className="absolute right-2 top-1/2 -translate-y-1/2">{trailing}</div>
          ) : null}
        </div>
        {error ? (
          <p id={errorId} className="flex items-center gap-1.5 text-sm text-danger-text">
            <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);
TextField.displayName = "TextField";
