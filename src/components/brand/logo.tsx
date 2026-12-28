import { useId } from "react";

import { appConfig } from "@/config/app";
import { cn } from "@/lib/utils";

interface LogoProps {
  /** "light" is for dark surfaces such as the navy brand panel. */
  tone?: "dark" | "light";
  showProduct?: boolean;
  className?: string;
}

export function LogoMark({ className }: { className?: string }) {
  const gradientId = useId();
  return (
    <svg viewBox="0 0 40 40" className={cn("size-10 shrink-0", className)} aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--royal)" />
          <stop offset="1" stopColor="var(--navy)" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#${gradientId})`} />
      <path
        d="M27.5 14.2A9.5 9.5 0 1 0 29.5 20H20.5"
        fill="none"
        stroke="var(--navy-foreground)"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="30" cy="10.4" r="2.2" fill="var(--teal)" />
    </svg>
  );
}

export function Logo({ tone = "dark", showProduct = true, className }: LogoProps) {
  const light = tone === "light";
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <LogoMark className={cn(light && "rounded-[11px] ring-1 ring-navy-foreground/15")} />
      <div className="min-w-0 leading-tight">
        <p
          className={cn(
            "font-display text-lg font-extrabold tracking-tight",
            light ? "text-navy-foreground" : "text-navy",
          )}
        >
          {appConfig.company}
        </p>
        {showProduct ? (
          <p
            className={cn(
              "text-xs font-medium tracking-wide",
              light ? "text-navy-foreground/70" : "text-muted-foreground",
            )}
          >
            {appConfig.product}
          </p>
        ) : null}
      </div>
    </div>
  );
}
