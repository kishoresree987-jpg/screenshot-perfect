import { appConfig } from "@/config/app";
import { cn } from "@/lib/utils";

interface LogoProps {
  /** "light" is for dark surfaces such as the red brand panel. */
  tone?: "dark" | "light";
  showProduct?: boolean;
  className?: string;
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)]",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-5">
        <path
          d="M5.5 18.5 11.2 5.8a.9.9 0 0 1 1.6 0l5.7 12.7"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Logo({ tone = "dark", showProduct = true, className }: LogoProps) {
  const light = tone === "light";
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <LogoMark
        className={cn(
          light && "bg-white/15 ring-1 ring-white/25",
        )}
      />
      <div className="min-w-0 leading-tight">
        <p
          className={cn(
            "font-poppins text-[17px] font-bold tracking-[0.06em]",
            light ? "text-white" : "text-[var(--text-main)]",
          )}
        >
          APPEL{" "}
          <span
            className={cn(
              "font-normal",
              light ? "text-white/90" : "text-[var(--brand-primary)]",
            )}
          >
            GROUPS
          </span>
        </p>
        {showProduct ? (
          <p
            className={cn(
              "truncate text-[11px] font-medium tracking-wide",
              light ? "text-white/75" : "text-[var(--text-muted)]",
            )}
          >
            {appConfig.product}
          </p>
        ) : null}
      </div>
    </div>
  );
}
