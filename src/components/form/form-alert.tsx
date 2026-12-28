import { CircleAlert, CircleCheck, Info } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const TONES = {
  error: {
    icon: CircleAlert,
    box: "border-destructive/25 bg-destructive/5",
    icon_: "text-danger-text",
  },
  success: { icon: CircleCheck, box: "border-success/30 bg-success/5", icon_: "text-success" },
  info: { icon: Info, box: "border-border bg-muted", icon_: "text-primary" },
} as const;

interface FormAlertProps {
  tone: keyof typeof TONES;
  title?: string;
  children: ReactNode;
  className?: string;
}

/** Inline message for form-level errors, confirmations and notices. */
export function FormAlert({ tone, title, children, className }: FormAlertProps) {
  const { icon: Icon, box, icon_ } = TONES[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-lg border p-4 text-sm text-foreground", box, className)}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", icon_)} aria-hidden="true" />
      <div className="min-w-0 space-y-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className="text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}
