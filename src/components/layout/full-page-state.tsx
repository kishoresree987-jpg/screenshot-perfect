import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";

import { Logo } from "@/components/brand/logo";

/** Centered branded loading screen used while the session is being checked. */
export function FullPageLoader({ label }: { label: string }) {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4"
      role="status"
    >
      <Logo />
      <div className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground">
        <LoaderCircle className="size-4 animate-spin text-primary" aria-hidden="true" />
        <p>{label}</p>
      </div>
    </div>
  );
}

interface FullPageMessageProps {
  title: string;
  description: string;
  action?: ReactNode;
}

/** Centered message for error and empty states that replace a whole page. */
export function FullPageMessage({ title, description, action }: FullPageMessageProps) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border bg-card p-10 text-center shadow-card">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        {action ? <div className="mt-8">{action}</div> : null}
      </div>
    </div>
  );
}
